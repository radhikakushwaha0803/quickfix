import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <b>QuickFix</b>
        <div className="footer-links">
          <Link to="/services">Services</Link>
          <a href="/#how">How it works</a>
          <Link to="/register">Become a provider</Link>
        </div>
        <span>© 2026 QuickFix. MCA FSD Project.</span>
      </div>
    </footer>
  );
}