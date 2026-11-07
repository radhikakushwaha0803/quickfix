import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Footer from '../components/Footer';

const categories = [
  { name: 'Electrician', desc: 'Wiring, switches, fans, fittings', icon: 'M13 2 4 14h7l-1 8 9-12h-7z' },
  { name: 'Plumbing', desc: 'Leaks, taps, pipes, drainage', icon: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z' },
  { name: 'AC Repair', desc: 'Service, gas refill, installation', icon: 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7' },
  { name: 'Home Cleaning', desc: 'Deep clean, kitchen, bathroom', icon: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z' },
  { name: 'Carpentry', desc: 'Furniture repair, doors, shelves', icon: 'M4 4h6v16H4zM10 8h3M10 12h3M10 16h3' },
  { name: 'Painting', desc: 'Interior, exterior, touch-ups', icon: 'M4 3h14v6H4zM18 6h2v5h-8v4M10 15h4v6h-4z' },
  { name: 'Appliance Repair', desc: 'Washing machine, fridge, geyser', icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3' },
  { name: 'Pest Control', desc: 'Termite, cockroach, general', icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' },
];

function Icon({ d }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('Electrician');
  const [area, setArea] = useState('');
  const [top, setTop] = useState([]);

  // Database se top-rated services
  useEffect(() => {
    api
      .get('/services', { params: { sort: 'rating' } })
      .then((res) => setTop(res.data.slice(0, 3)))
      .catch(() => {});
  }, []);

  const search = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({ category });
    if (area.trim()) params.set('area', area.trim());
    navigate(`/services?${params.toString()}`);
  };

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <span className="pill">Local home services, on demand</span>
            <h1>Home repairs, booked in <span>minutes</span>, not days.</h1>
            <p className="lead">
              Find nearby electricians, plumbers, cleaners and more. Book a verified professional,
              track your booking, and rate the job when it is done.
            </p>

            <form className="hero-search" onSubmit={search}>
              <div className="field">
                <label htmlFor="h-cat">Service</label>
                <select id="h-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="h-area">Your area</label>
                <input id="h-area" placeholder="e.g. Surat" value={area} onChange={(e) => setArea(e.target.value)} />
              </div>
              <button type="submit">Find a pro</button>
            </form>

            <div className="chips">
              <span>Popular:</span>
              <Link to="/services?category=Electrician">Electrician</Link>
              <Link to="/services?category=Plumbing">Plumbing</Link>
              <Link to="/services?category=AC%20Repair">AC Repair</Link>
            </div>
          </div>

          <div className="hero-card-wrap">
            <div className="preview-card">
              <div className="preview-head">
                <span>Track every booking</span>
                <span className="badge status-confirmed">Confirmed</span>
              </div>
              <div className="preview-title">AC Service &amp; Cleaning</div>
              <div className="timeline">
                <div className="step"><span className="dot">✓</span>Pending: request sent</div>
                <div className="step"><span className="dot">✓</span>Confirmed: provider accepted</div>
                <div className="step"><span className="dot todo"></span>Completed: rate your experience</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <h2>What do you need fixed?</h2>
        <p className="sub">Pick a category to see providers in your area.</p>
        <div className="cat-grid">
          {categories.map((c) => (
            <Link key={c.name} to={`/services?category=${encodeURIComponent(c.name)}`} className="cat-card">
              <span className="icon-box"><Icon d={c.icon} /></span>
              <b>{c.name}</b>
              <span>{c.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" id="how">
        <h2>How QuickFix works</h2>
        <p className="sub">Three simple steps from problem to done.</p>
        <div className="steps-grid">
          <div className="step-card">
            <span className="num">1</span>
            <b>Choose a service</b>
            <span>Search or browse categories, then filter providers by area, rating and price.</span>
          </div>
          <div className="step-card">
            <span className="num">2</span>
            <b>Book a verified provider</b>
            <span>Pick a date and time. The provider reviews your request and confirms it.</span>
          </div>
          <div className="step-card">
            <span className="num">3</span>
            <b>Track and review</b>
            <span>Follow the booking status from pending to completed, then leave a rating.</span>
          </div>
        </div>
      </section>

      {/* TOP RATED (real data) */}
      {top.length > 0 && (
        <div className="band">
          <section className="section">
            <h2>Top-rated services</h2>
            <p className="sub">Highly rated by customers on QuickFix.</p>
            <div className="grid">
              {top.map((s) => (
                <div className="service-card" key={s._id}>
                  <span className="tag">{s.category}</span>
                  <h3>{s.title}</h3>
                  <p className="muted">By {s.provider?.name} &middot; {s.area}</p>
                  <p className="muted">
                    {s.reviewCount > 0 ? `★ ${s.avgRating} (${s.reviewCount})` : 'No reviews yet'}
                  </p>
                  <p className="price">₹{s.price}</p>
                  <Link className="btn" to={`/book/${s._id}`}>Book now</Link>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ROLES */}
      <section className="section">
        <h2>One platform, three dashboards</h2>
        <p className="sub">Everyone gets a view built for their job.</p>
        <div className="steps-grid">
          <div className="role-card">
            <b>Customer</b>
            <ul>
              <li>Search and filter services</li>
              <li>Book and track requests</li>
              <li>Rate completed jobs</li>
            </ul>
          </div>
          <div className="role-card">
            <b>Provider</b>
            <ul>
              <li>List services and prices</li>
              <li>Accept or reject bookings</li>
              <li>Mark jobs as completed</li>
            </ul>
          </div>
          <div className="role-card">
            <b>Admin</b>
            <ul>
              <li>Approve new providers</li>
              <li>Monitor users and bookings</li>
              <li>Keep the platform trusted</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <div className="cta-inner">
          <div>
            <h3>Are you a service professional?</h3>
            <p>Join QuickFix as a provider, list your services and get booking requests from nearby customers.</p>
          </div>
          <Link to="/register" className="btn-amber">Register as provider</Link>
        </div>
      </section>

      <Footer />
    </>
  );
}