import {useState} from 'react';
import {api, formatDate, today} from './api.js';

export default function BookingForm({rooms, initial, onBooked}) {
  const [form, setForm] = useState({roomId: String(rooms[0]?.id || ''), title: '', date: today(), startTime: '09:00', endTime: '10:00', ...initial});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const field = (name) => ({value: form[name], onChange: (event) => {setForm({...form, [name]: event.target.value}); setMessage(null);}});
  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (!form.roomId || !form.title.trim() || !form.date || !form.startTime || !form.endTime) return setMessage({error: true, text: 'Vui lòng nhập đầy đủ thông tin đặt phòng.'});
    if (form.endTime <= form.startTime) return setMessage({error: true, text: 'Giờ kết thúc phải sau giờ bắt đầu.'});
    setSaving(true); setMessage(null);
    try {
      await api('/bookings', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({...form, owner: 'Nam'})});
      setMessage({text: 'Đã đặt phòng thành công. Bạn có thể xem lịch trong “Lịch của tôi”.'});
      onBooked();
    } catch (error) {setMessage({error: true, text: error.message});}
    finally {setSaving(false);}
  };
  return <form className="booking-form card" onSubmit={submit} noValidate>
    <label>Phòng <select aria-label="Phòng" {...field('roomId')} required>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
    <label>Nội dung <input {...field('title')} required /></label>
    <label>Ngày <span className="date-control"><input aria-label="Ngày" type="date" {...field('date')} required /><span>{formatDate(form.date)}</span></span></label>
    <div className="time-fields"><label>Từ <input type="time" {...field('startTime')} required /></label><label>Đến <input type="time" {...field('endTime')} required /></label></div>
    <button disabled={saving || !rooms.length}>{saving ? 'Đang đặt phòng…' : message?.error ? 'Thử lại đặt phòng' : 'Đặt phòng'}</button>
    {message && <p className={message.error ? 'error' : 'success'} role={message.error ? 'alert' : 'status'}>{message.text}</p>}
  </form>;
}
