import {createRoot} from 'react-dom/client';
import {useEffect, useRef, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import {api, formatDate, today} from './api.js';
import './styles.css';

const routes = [{id: 'book', label: 'Đặt phòng'}, {id: 'rooms', label: 'Phòng họp'}, {id: 'my-bookings', label: 'Lịch của tôi'}];
const currentPage = () => routes.some((route) => `#${route.id}` === location.hash) ? location.hash.slice(1) : 'book';
function useApi(path, revision) {
  const [state, setState] = useState({loading: true, data: [], error: ''});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setState({loading: true, data: [], error: ''});
    api(path).then((data) => {if (active) setState({loading: false, data, error: ''});})
      .catch((error) => {if (active) setState({loading: false, data: [], error: error.message});});
    return () => {active = false;};
  }, [path, revision, attempt]);
  return {...state, retry: () => setAttempt((value) => value + 1)};
}
function LoadState({state, children, empty}) {
  if (state.loading) return <p role="status">Đang tải dữ liệu…</p>;
  if (state.error) return <div className="notice" role="alert"><p className="error">{state.error}</p><button onClick={state.retry}>Thử lại</button></div>;
  if (!state.data.length) return <p className="notice">{empty}</p>;
  return children;
}
function Rooms({rooms, date, setDate, revision, onBook}) {
  const bookings = useApi(`/bookings?date=${encodeURIComponent(date)}`, revision);
  return <>
    <label className="date-filter">Ngày <span className="date-control"><input aria-label="Ngày" type="date" value={date} onChange={(event) => {if (event.target.value) setDate(event.target.value);}} /><span>{formatDate(date)}</span></span></label>
    <LoadState state={rooms} empty="Chưa có phòng họp.">
      {bookings.loading || bookings.error ? <LoadState state={bookings} /> : <div className="card-grid">{rooms.data.map((room) => {
        const busy = bookings.data.filter((booking) => booking.room_id === room.id && booking.status !== 'cancelled');
        return <article className="card" key={room.id}>
          <h2>{room.name}</h2><p>Sức chứa: {room.capacity} người</p>
          <div className="busy-times">{busy.length ? busy.map((booking) => <p key={booking.id}>{booking.start_time}–{booking.end_time} đã đặt</p>) : <p>Còn trống cả ngày</p>}</div>
          <button onClick={() => onBook(room.id)}>Đặt phòng này</button>
        </article>;
      })}</div>}
    </LoadState>
  </>;
}
function MyBookings({revision, onChanged}) {
  const bookings = useApi('/bookings?owner=Nam', revision);
  const [target, setTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const dialog = useRef(null);
  const cancelTrigger = useRef(null);
  useEffect(() => {if (target) dialog.current.showModal();}, [target]);
  const close = () => {dialog.current.close(); setTarget(null); setError(''); cancelTrigger.current?.focus();};
  const cancel = async () => {
    if (saving) return;
    setSaving(true); setError('');
    try {
      await api(`/bookings/${target.id}/cancel`, {method: 'PATCH'});
      close(); setSuccess('Đã hủy lịch thành công.'); onChanged();
    } catch (error) {setError(error.message);}
    finally {setSaving(false);}
  };
  return <>
    {success && <p className="success" role="status">{success}</p>}
    <LoadState state={bookings} empty="Bạn chưa có lịch đặt phòng nào.">
      <div className="card-grid">{bookings.data.map((booking) => <article className="card" key={booking.id}>
        <h2>{booking.title}</h2><p>{booking.room_name}</p><p>{formatDate(booking.date)} · {booking.start_time}–{booking.end_time}</p>
        <span className={`badge ${booking.status === 'cancelled' ? 'cancelled' : ''}`}>{booking.status === 'cancelled' ? 'Đã hủy' : 'Đã đặt'}</span>
        {booking.status !== 'cancelled' && <button className="outline cancel-button" onClick={(event) => {cancelTrigger.current = event.currentTarget; setTarget(booking); setSuccess('');}} aria-label={`Hủy lịch ${booking.title}`}>Hủy lịch</button>}
      </article>)}</div>
    </LoadState>
    <dialog ref={dialog} aria-labelledby="cancel-title" onCancel={(event) => {event.preventDefault(); if (!saving) close();}}>
      <h2 id="cancel-title">Hủy lịch đã đặt?</h2>
      {target && <p>Hủy “{target.title}” tại {target.room_name}, ngày {formatDate(target.date)}, {target.start_time}–{target.end_time}?</p>}
      {error && <p role="alert" className="error">{error}</p>}
      <div className="dialog-actions"><button className="outline" onClick={close} disabled={saving}>Quay lại</button><button onClick={cancel} disabled={saving}>{saving ? 'Đang hủy…' : error ? 'Thử lại hủy lịch' : 'Xác nhận hủy'}</button></div>
    </dialog>
  </>;
}
function App() {
  const [page, setPage] = useState(currentPage);
  const [date, setDate] = useState(today);
  const [initial, setInitial] = useState(null);
  const [revision, setRevision] = useState(0);
  const rooms = useApi('/rooms', 0);
  useEffect(() => {
    const navigate = () => setPage(currentPage());
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const changed = () => setRevision((value) => value + 1);
  const book = (roomId) => {setInitial({roomId: String(roomId), date}); location.hash = 'book';};
  return <>
    <header><a className="brand" href="#book">Đặt phòng họp</a><nav aria-label="Điều hướng chính">{routes.map((route) => <a key={route.id} href={`#${route.id}`} aria-current={page === route.id ? 'page' : undefined}>{route.label}</a>)}</nav></header>
    <main><h1>{page === 'rooms' ? 'Phòng họp' : page === 'my-bookings' ? 'Lịch của tôi' : 'Đặt phòng họp'}</h1>
      {page === 'book' && <LoadState state={rooms} empty="Chưa có phòng họp để đặt."><BookingForm rooms={rooms.data} initial={initial} onBooked={changed} /></LoadState>}
      {page === 'rooms' && <Rooms rooms={rooms} date={date} setDate={setDate} revision={revision} onBook={book} />}
      {page === 'my-bookings' && <MyBookings revision={revision} onChanged={changed} />}
    </main>
  </>;
}
createRoot(document.getElementById('root')).render(<App />);
