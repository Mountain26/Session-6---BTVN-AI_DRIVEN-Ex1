import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';

test('booking validation, cancellation, ownership, migration and restart persistence', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'booking-test-'));
  const path = join(directory, 'data.db');
  const legacy = new DatabaseSync(path);
  legacy.exec(`CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT NOT NULL, capacity INTEGER NOT NULL);
    CREATE TABLE bookings (id INTEGER PRIMARY KEY, room_id INTEGER NOT NULL, owner TEXT NOT NULL,
      title TEXT NOT NULL, date TEXT NOT NULL, start_time TEXT NOT NULL, end_time TEXT NOT NULL);
    INSERT INTO rooms VALUES (1, 'Phòng kiểm tra', 6);
    INSERT INTO bookings VALUES (1, 1, 'Hà', 'Lịch của Hà', '2026-12-14', '13:00', '14:00');`);
  legacy.close();
  let child;
  let base;
  const start = async () => {
    child = spawn(process.execPath, ['server/index.js'], {env: {...process.env, PORT: '0', BOOKING_DB_PATH: path}, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']});
    const address = await new Promise((resolve, reject) => {
      let output = '';
      child.stdout.on('data', (data) => {output += data; const match = output.match(/http:\/\/localhost:\d+/); if (match) resolve(match[0]);});
      child.once('error', reject);
      child.once('exit', (code) => reject(new Error(`Server exited: ${code}`)));
    });
    base = address + '/api';
  };
  const stop = async () => {if (child && child.exitCode === null) {const exited = once(child, 'exit'); child.kill(); await exited;}};
  const call = async (route, method = 'GET', data) => {
    const response = await fetch(base + route, {method, headers: {'Content-Type': 'application/json'}, body: data === undefined ? undefined : JSON.stringify(data)});
    return {status: response.status, body: await response.json()};
  };
  try {
    await start();
    assert.equal((await call('/rooms')).body.length, 1);
    assert.equal((await call('/bookings')).body[0].status, 'confirmed');
    assert.equal((await call('/bookings?owner=Nam')).body.length, 0);
    assert.equal((await call('/bookings/1/cancel', 'PATCH')).status, 404);
    const booking = {roomId: '1', owner: 'Nam', title: 'Kiểm tra', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};
    for (const invalid of [{...booking, title: ' '}, {...booking, date: ''}, {...booking, endTime: '08:00'}, {...booking, date: '2026-02-30'}, {...booking, roomId: 999}]) {
      assert.equal((await call('/bookings', 'POST', invalid)).status, 400);
    }
    const created = await call('/bookings', 'POST', booking);
    assert.equal(created.status, 201);
    assert.equal((await call('/bookings', 'POST', {...booking, startTime: '09:30', endTime: '10:30'})).status, 409);
    assert.equal((await call(`/bookings/${created.body.id}/cancel`, 'PATCH')).status, 200);
    assert.equal((await call('/bookings?owner=Nam')).body[0].status, 'cancelled');
    assert.equal((await call('/bookings', 'POST', booking)).status, 201);
    assert.equal((await call('/bookings', 'POST', {...booking, startTime: '10:00', endTime: '11:00'})).status, 201);
    await stop();
    await start();
    const persisted = (await call('/bookings?owner=Nam&date=2026-12-16')).body;
    assert.equal(persisted.length, 3);
    assert.equal(persisted[0].status, 'cancelled');
    assert.equal(persisted[1].status, 'confirmed');
    assert.ok(persisted.every((item) => item.owner === 'Nam' && item.room_name === 'Phòng kiểm tra'));
    assert.equal((await call('/bookings', 'POST', booking)).status, 409);
  } finally {
    await stop();
    await rm(directory, {recursive: true, force: true});
  }
});
