import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const emptyForm = { title: '', category: '', description: '', price: '', area: '' };

export default function ProviderDashboard() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    try {
      const [s, c] = await Promise.all([
        api.get('/services/mine'),
        api.get('/services/categories'),
      ]);
      setServices(s.data);
      setCategories(c.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load data');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // CREATE
  const addService = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/services', form);
      setForm(emptyForm);
      setSuccess('Service added');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add service');
    }
  };

  // UPDATE (active / inactive)
  const toggleActive = async (service) => {
    await api.put(`/services/${service._id}`, { isActive: !service.isActive });
    load();
  };

  // DELETE
  const removeService = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    await api.delete(`/services/${id}`);
    load();
  };

  return (
    <div className="wide">
      <p><Link to="/">&larr; Home</Link></p>
      <h1>Provider Dashboard</h1>
      <p><Link to="/provider/bookings">View booking requests &rarr;</Link></p>
      {error && <div className="error">{error}</div>}
      {success && <p style={{ color: '#0f766e', fontWeight: 600 }}>{success}</p>}

      <form className="card" onSubmit={addService}>
        <h2>Add a service</h2>

        <label htmlFor="title">Service title</label>
        <input id="title" name="title" value={form.title} onChange={handleChange} required />

        <label htmlFor="category">Category</label>
        <select id="category" name="category" value={form.category} onChange={handleChange} required>
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <label htmlFor="description">Description</label>
        <input id="description" name="description" value={form.description} onChange={handleChange} />

        <label htmlFor="price">Price (₹)</label>
        <input id="price" name="price" type="number" min="0" value={form.price} onChange={handleChange} required />

        <label htmlFor="area">Service area</label>
        <input id="area" name="area" value={form.area} onChange={handleChange} required />

        <button type="submit">Add service</button>
      </form>

      <h2>My services</h2>
      <table>
        <thead>
          <tr><th>Title</th><th>Category</th><th>Price</th><th>Area</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {services.length === 0 && (
            <tr><td colSpan="6">No services yet</td></tr>
          )}
          {services.map((s) => (
            <tr key={s._id}>
              <td>{s.title}</td>
              <td>{s.category}</td>
              <td>₹{s.price}</td>
              <td>{s.area}</td>
              <td>{s.isActive ? 'Active' : 'Hidden'}</td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <button className="small" onClick={() => toggleActive(s)}>
                  {s.isActive ? 'Hide' : 'Show'}
                </button>{' '}
                <button className="small" onClick={() => removeService(s._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}