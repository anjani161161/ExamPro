import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AuthContext } from '../context/AuthContext.jsx';

export default function Login() {
  const navigate = useNavigate();
  const { login, user } = useContext(AuthContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function decodeJwtRole(token) {
    try {
      if (!token) return null;
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload?.role || null;
    } catch {
      return null;
    }
  }

  function loginRoleFallback() {
    const roleFromContext = user?.role;
    if (roleFromContext) return roleFromContext;

    const token = localStorage.getItem('exampro_token');
    return decodeJwtRole(token) || 'student';
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ email, password });
      // Role-based redirect (use AuthContext user.role)
      // Fallback to JWT decoding if role is missing.
      const role = loginRoleFallback();

      const targetByRole = {
        admin: '/admin',
        teacher: '/teacher',
        student: '/dashboard'
      };

      navigate(targetByRole[role] || '/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '40px auto' }}>
      <h2>Login</h2>
      <form onSubmit={onSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            type="email"
            style={{ width: '100%', padding: 8 }}
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Password</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            type="password"
            style={{ width: '100%', padding: 8 }}
          />
        </div>
        {error ? <p style={{ color: 'crimson' }}>{error}</p> : null}
        <button disabled={loading} type="submit" style={{ padding: '8px 14px' }}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p style={{ marginTop: 12 }}>
        No account? <a href="/register">Register</a>
      </p>
    </div>
  );
}

