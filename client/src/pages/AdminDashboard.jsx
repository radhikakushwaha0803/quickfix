import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [providers, setProviders] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [s, p] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users', { params: { role: 'provider' } }),
      ]);
      setStats(s.data);
      setProviders(p.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load data');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id) => {
    await api.patch(`/admin/providers/${id}/approve`);
    load();
  };

  return (
    <div className="wide">
      <p><Link to="/">&larr; Home</Link></p>
      <h1>Admin Dashboard</h1>
      {error && <div className="error">{error}</div>}

      {stats && (
        <div className="stats">
          <div className="stat"><b>{stats.customers}</b><span>Customers</span></div>
          <div className="stat"><b>{stats.providers}</b><span>Approved providers</span></div>
          <div className="stat"><b>{stats.pendingProviders}</b><span>Pending approval</span></div>
          <div className="stat"><b>{stats.bookings}</b><span>Bookings</span></div>
        </div>
      )}

      <h2>Providers</h2>
      <table>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Area</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {providers.length === 0 && (
            <tr><td colSpan="5">No providers yet</td></tr>
          )}
          {providers.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.email}</td>
              <td>{p.area || '-'}</td>
              <td>{p.isApproved ? 'Approved' : 'Pending'}</td>
              <td>
                {!p.isApproved && (
                  <button className="small" onClick={() => approve(p._id)}>Approve</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}