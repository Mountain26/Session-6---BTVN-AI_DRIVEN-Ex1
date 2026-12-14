import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

export const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (request.method === 'GET' && url.pathname === '/api/rooms') {
      return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id').all());
    }
    if (request.method === 'GET' && url.pathname === '/api/bookings') {
      const conditions = [];
      const values = [];
      for (const key of ['date', 'owner']) {
        if (url.searchParams.has(key)) {
          conditions.push(`b.${key} = ?`);
          values.push(url.searchParams.get(key));
        }
      }
      const bookings = db.prepare(`SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id = b.room_id ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''} ORDER BY b.date, b.start_time, b.id`).all(...values);
      return send(response, 200, bookings);
    }
    const cancel = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
    if (request.method === 'PATCH' && cancel) {
      const result = db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND owner = 'Nam'").run(cancel[1]);
      if (!result.changes) return send(response, 404, {error: 'Không tìm thấy lịch của bạn.'});
      return send(response, 200, {ok: true, status: 'cancelled'});
    }
    if (request.method === 'POST' && url.pathname === '/api/bookings') {
      let raw = '';
      for await (const chunk of request) raw += chunk;
      let body;
      try { body = JSON.parse(raw); } catch {return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ.'});}
      const {roomId, title, date, startTime, endTime} = body || {};
      if (!roomId || typeof title !== 'string' || !title.trim() || !date || !startTime || !endTime) {
        return send(response, 400, {error: 'Vui lòng nhập đầy đủ thông tin đặt phòng.'});
      }
      const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
      const parsedDate = new Date(`${date}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date || !timePattern.test(startTime) || !timePattern.test(endTime)) {
        return send(response, 400, {error: 'Ngày hoặc giờ không hợp lệ.'});
      }
      if (endTime <= startTime) return send(response, 400, {error: 'Giờ kết thúc phải sau giờ bắt đầu.'});
      if (!db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId)) return send(response, 400, {error: 'Phòng đã chọn không tồn tại.'});
      const clash = db.prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?").get(roomId, date, endTime, startTime);
      if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này. Vui lòng chọn giờ khác.'});
      const result = db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(roomId, 'Nam', title.trim(), date, startTime, endTime);
      return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
    }
    return send(response, 404, {error: 'Không tìm thấy.'});
  } catch (error) {
    console.error(error);
    return send(response, 500, {error: 'Không thể xử lý yêu cầu. Vui lòng thử lại.'});
  }
});
server.listen(Number(process.env.PORT || 5191), () => console.log(`API: http://localhost:${server.address().port}`));
