import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api';

export default function LoginPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const { login, token } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const endpoint = isRegisterMode ? '/auth/register' : '/auth/login';
      const payload = isRegisterMode
        ? { name: name.trim(), email: email.trim(), password, phone: phone.trim() }
        : { email: email.trim(), password };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Authentication failed. Please try again.');
        return;
      }

      if (isRegisterMode) {
        setSuccessMsg('Registration successful! Please sign in with your credentials.');
        setIsRegisterMode(false);
        setPassword('');
        return;
      }

      login({
        customer: data.customer,
        token: data.token,
        role: data.customer?.role,
      });

      const userRole = data.customer?.role;
      navigate(
        userRole === 'agent'
          ? '/agent'
          : userRole === 'admin'
            ? '/admin'
            : '/my-parcels'
      );
    } catch {
      setError('Unable to reach server. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-container">
      <div className="auth-split">
        <div className="auth-showcase">
          <div>
            <span className="showcase-badge">Regional Express Network</span>
            <h2>Fast, trackable parcel delivery from hub to doorstep.</h2>
            <p className="muted-text">
              Book shipments with instant tariff calculation, track live milestones, and connect across operational hubs.
            </p>
          </div>

          <div className="showcase-image-wrap">
            <img
              src="/images/hero-courier.jpg"
              alt="SwiftParcel delivery van and parcel logistics"
              className="showcase-image"
            />
          </div>

          <div className="feature-pills">
            <div className="feature-pill">
              <strong>Instant Quotes</strong>
              <span>Live ₹50 + ₹20/kg rate preview</span>
            </div>
            <div className="feature-pill">
              <strong>Live Tracking</strong>
              <span>4-stage verified dispatch flow</span>
            </div>
            <div className="feature-pill">
              <strong>Cached Hubs</strong>
              <span>Fast regional hub lookups</span>
            </div>
          </div>
        </div>

        <div className="card auth-card">
          <div className="card-header">
            <h1>{isRegisterMode ? 'Create SwiftParcel Account' : 'Sign in to SwiftParcel'}</h1>
            <p className="muted-text">
              {isRegisterMode
                ? 'Register as a customer to book and track parcels.'
                : 'Enter your credentials to access your dashboard.'}
            </p>
          </div>

          {token && (
            <div className="alert alert-info">
              You are already signed in. Use the navigation bar to view your workspace.
            </div>
          )}

          {error && <div className="alert alert-error">{error}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            {isRegisterMode && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Yaksh Patel"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading
                ? 'Please wait...'
                : isRegisterMode
                  ? 'Register Customer'
                  : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '1.1rem', textAlign: 'center' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setIsRegisterMode((prev) => !prev);
                setError('');
                setSuccessMsg('');
              }}
            >
              {isRegisterMode ? 'Already have an account? Sign In' : 'New customer? Register here'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
