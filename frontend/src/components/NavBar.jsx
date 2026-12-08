import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  const homePath = !token
    ? '/'
    : role === 'agent'
      ? '/agent'
      : role === 'admin'
        ? '/admin'
        : '/my-parcels';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={homePath} className="navbar-brand">
          <span className="brand-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </span>
          SwiftParcel
        </Link>

        <nav className="navbar-links">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Login
            </Link>
          )}
          {token && role === 'customer' && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={isActive('/my-parcels')}>
                My Parcels
              </Link>
            </>
          )}
          {token && role === 'agent' && (
            <Link to="/agent" className={isActive('/agent')}>
              Agent Panel
            </Link>
          )}
          {token && role === 'admin' && (
            <Link to="/admin" className={isActive('/admin')}>
              Admin Panel
            </Link>
          )}
        </nav>

        {token && (
          <div className="navbar-user">
            <span className="user-pill">
              {customer?.name || customer?.email || 'User'} · {role}
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
