import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function ProviderBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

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

  const changeStatus = async (id, status) => {
    setError('');
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status');
    }
  };

  return (
    <div className="wide">
      <p><Link to="/provider">&larr; Provider Dashboard</Link></p>
      <h1>Booking requests</h1>
      {error && <div className="error">{error}</div>}

      <table>
        <thead>
          <tr>
            <th>Service</th><th>Customer</th><th>Address</th><th>When</th><th>Price</th><th>Status</th><th></th>
          </tr>
        </thead>
        <tbody>
          {bookings.length === 0 && (
            <tr><td colSpan="7">No bookings yet</td></tr>
          )}
          {bookings.map((b) => (
            <tr key={b._id}>
              <td>{b.service?.title}</td>
              <td>{b.customer?.name}<br /><span className="muted">{b.customer?.phone}</span></td>
              <td>{b.address}{b.note && <><br /><span className="muted">Note: {b.note}</span></>}</td>
              <td>{new Date(b.date).toLocaleString()}</td>
              <td>₹{b.price}</td>
              <td><span className={`badge status-${b.status}`}>{b.status}</span></td>
              <td style={{ whiteSpace: 'nowrap' }}>
                {b.status === 'pending' && (
                  <>
                    <button className="small" onClick={() => changeStatus(b._id, 'confirmed')}>Confirm</button>{' '}
                    <button className="small" onClick={() => changeStatus(b._id, 'rejected')}>Reject</button>
                  </>
                )}
                {b.status === 'confirmed' && (
                  <button className="small" onClick={() => changeStatus(b._id, 'completed')}>Mark completed</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}