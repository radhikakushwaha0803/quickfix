import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';

const initialFilters = { q: '', category: '', area: '', minPrice: '', maxPrice: '', sort: '' };

export default function Services() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    ...initialFilters,
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    area: searchParams.get('area') || '',
  });
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  // Categories ek hi baar load hongi
  useEffect(() => {
    api.get('/services/categories').then((res) => setCategories(res.data));
  }, []);

  // Jab bhi koi filter badle, services dobara aayengi
  useEffect(() => {
    const params = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params[key] = value;
    });
    api
      .get('/services', { params })
      .then((res) => {
        setServices(res.data);
        setError('');
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load services'));
  }, [filters]);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="wide">
      <p><Link to="/">&larr; Home</Link></p>
      <h1>Find a service</h1>

      <div className="filters">
        <input name="q" placeholder="Search (e.g. AC, plumber)" value={filters.q} onChange={handleChange} />
        <select name="category" value={filters.category} onChange={handleChange}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input name="area" placeholder="Area (e.g. Surat)" value={filters.area} onChange={handleChange} />
        <input name="minPrice" type="number" min="0" placeholder="Min price" value={filters.minPrice} onChange={handleChange} />
        <input name="maxPrice" type="number" min="0" placeholder="Max price" value={filters.maxPrice} onChange={handleChange} />
        <select name="sort" value={filters.sort} onChange={handleChange}>
          <option value="">Sort: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      {error && <div className="error">{error}</div>}
      <p>{services.length} service(s) found</p>

      <div className="grid">
        {services.map((s) => (
          <div className="service-card" key={s._id}>
            <span className="tag">{s.category}</span>
            <h3>{s.title}</h3>
            <p className="muted">{s.description || 'No description'}</p>
            <p className="muted">By {s.provider?.name} &middot; {s.area}</p>
            <p className="muted">
              {s.reviewCount > 0 ? `★ ${s.avgRating} (${s.reviewCount})` : 'No reviews yet'}
            </p>
                        <Link className="btn" to={`/book/${s._id}`}>Book now</Link>
          </div>
        ))}
      </div>
    </div>
  );
}