import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

export default function BookService() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [form, setForm] = useState({ date: '', address: '', note: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get(`/services/${id}`)
      .then((res) => setService(res.data))
      .catch(() => setError('Service not found'));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/bookings', { serviceId: id, ...form });
      navigate('/my-bookings');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <p><Link to="/services">&larr; Back to services</Link></p>
      {service && (
        <div className="card" style={{ marginBottom: 16 }}>
          <span className="tag">{service.category}</span>
          <h2>{service.title}</h2>
          <p className="muted">By {service.provider?.name} &middot; {service.area}</p>
          <p className="price">₹{service.price}</p>
        </div>
      )}

      <form className="card" onSubmit={handleSubmit}>
        <h2>Book this service</h2>
        {error && <div className="error">{error}</div>}

        <label htmlFor="date">Date and time</label>
        <input id="date" name="date" type="datetime-local" value={form.date} onChange={handleChange} required />

        <label htmlFor="address">Your address</label>
        <input id="address" name="address" value={form.address} onChange={handleChange} required />

        <label htmlFor="note">Note for the provider (optional)</label>
        <input id="note" name="note" value={form.note} onChange={handleChange} />

        <button type="submit" disabled={loading}>{loading ? 'Booking...' : 'Confirm booking'}</button>
      </form>
    </div>
  );
}