import React, { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <div className="login-card animate-in">
        <div className="login-brand">
          <div className="login-brand-icon">C</div>
          <h1>CADRE</h1>
          <p>AI-Driven Human Resource Intelligence</p>
        </div>

        {error && <div className="login-error">⚠ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              id="login-username"
              className="form-input"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              id="login-password"
              className="form-input"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: 14 }}
            disabled={loading}
          >
            {loading ? '◌ Authenticating...' : '🔐 Secure Login'}
          </button>
        </form>

        <div className="login-demo">
          <div className="login-demo-title">Demo Credentials</div>
          <div className="login-demo-item">
            <code>admin</code> / <code>admin123</code> — Full access
          </div>
          <div className="login-demo-item">
            <code>commander</code> / <code>cmd123</code> — Commander view
          </div>
          <div className="login-demo-item">
            <code>hr_officer</code> / <code>hr123</code> — HR view
          </div>
          <div className="login-demo-item">
            <code>medical</code> / <code>med123</code> — Medical view
          </div>
        </div>
      </div>
    </div>
  );
}
