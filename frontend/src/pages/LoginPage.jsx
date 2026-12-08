import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, token } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    const inferredRole = email.toLowerCase().includes('agent') ? 'agent' : 'customer';
    login({
      customer: {
        name: email.split('@')[0],
        email: email.trim(),
        role: inferredRole,
      },
      token: 'demo-local-token',
      role: inferredRole,
    });

    navigate(inferredRole === 'agent' ? '/agent' : '/my-parcels');
  };

  return (
    <section className="page-container auth-page">
      <div className="card auth-card">
        <div className="card-header">
          <h1>Sign in to SwiftParcel</h1>
          <p className="muted-text">
            Book shipments, track live status, and manage deliveries.
          </p>
        </div>

        {token && (
          <div className="alert alert-info">
            You are already signed in. Use the navigation bar to view your parcels.
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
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

          <button type="submit" className="btn btn-primary btn-full">
            Sign In
          </button>
        </form>
      </div>
    </section>
  );
}
