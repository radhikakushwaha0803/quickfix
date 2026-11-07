import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reviewing, setReviewing] = useState(null);
  const [review, setReview] = useState({ rating: '5', comment: '' });

  const load = async () => {
    try {
      const res = await api.get('/bookings/mine');
      setBookings(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load bookings');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.patch(`/bookings/${id}/status`, { status: 'cancelled' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/reviews', {
        bookingId: reviewing._id,
        rating: Number(review.rating),
        comment: review.comment,
      });
      setReviewing(null);
      setReview({ rating: '5', comment: '' });
      setMessage('Thanks for your review!');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save review');
    }
  };

  return (
    <div className="wide">
      <p><Link to="/">&larr; Home</Link> | <Link to="/services">Browse services</Link></p>
      <h1>My bookings</h1>
      {error && <div className="error">{error}</div>}
      {message && <p style={{ color: '#0f766e', fontWeight: 600 }}>{message}</p>}

      {reviewing && (
        <form className="card" onSubmit={submitReview}>
          <h2>Rate: {reviewing.service?.title}</h2>

          <label htmlFor="rating">Rating</label>
          <select id="rating" value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })}>
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Okay</option>
            <option value="2">2 - Poor</option>
            <option value="1">1 - Very bad</option>
          </select>

          <label htmlFor="comment">Comment (optional)</label>
          <input id="comment" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />

          <button type="submit">Submit review</button>
          <button type="button" onClick={() => setReviewing(null)} style={{ background: '#64748b' }}>Cancel</button>
        </form>
      )}

      <table>
        <thead>
          <tr><th>Service</th><th>Provider</th><th>When</th><th>Price</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {bookings.length === 0 && (
            <tr><td colSpan="6">No bookings yet</td></tr>
          )}
          {bookings.map((b) => (
            <tr key={b._id}>
              <td>{b.service?.title}</td>
              <td>{b.provider?.name}</td>
              <td>{new Date(b.date).toLocaleString()}</td>
              <td>₹{b.price}</td>
              <td><span className={`badge status-${b.status}`}>{b.status}</span></td>
              <td>
                {(b.status === 'pending' || b.status === 'confirmed') && (
                  <button className="small" onClick={() => cancel(b._id)}>Cancel</button>
                )}
                {b.status === 'completed' && !b.reviewed && (
                  <button className="small" onClick={() => { setReviewing(b); setMessage(''); }}>Rate</button>
                )}
                {b.status === 'completed' && b.reviewed && <span className="muted">Reviewed</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}