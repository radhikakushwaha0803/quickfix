import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  let dashboard = null;
  if (user?.role === 'admin') dashboard = { to: '/admin', label: 'Admin dashboard' };
  else if (user?.role === 'provider' && user.isApproved) dashboard = { to: '/provider', label: 'Dashboard' };
  else if (user?.role === 'customer') dashboard = { to: '/my-bookings', label: 'My bookings' };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="logo">
          <span className="logo-mark">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
            </svg>
          </span>
          QuickFix
        </Link>

        <nav className="nav-links" aria-label="Main">
          <Link to="/services">Services</Link>
          <a href="/#how">How it works</a>
          {!user && <Link to="/register">Become a provider</Link>}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="hello">Hi, {user.name}</span>
              {dashboard && <Link to={dashboard.to} className="btn-outline">{dashboard.label}</Link>}
              <button className="btn-solid" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline">Log in</Link>
              <Link to="/register" className="btn-solid">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}