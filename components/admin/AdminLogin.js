'use client';

import { useState } from 'react';
import Icon from '../Icons';
import { apiRequest } from '@/lib/api-client';

export default function AdminLogin({ initialError = '', onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      // The backend sets an HTTP-only cookie after checking the password.
      await apiRequest('/api/admin/session', { method: 'POST', body: JSON.stringify({ password }) });
      setPassword('');
      onLogin();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <span className="login-icon"><Icon name="lock" size={28} /></span>
        <span className="eyebrow">DESTINATION MANAGEMENT</span>
        <h1>A little behind<br />the adventure.</h1>
        <p>Sign in to add new places and keep the collection up to date.</p>
        <form onSubmit={handleLogin}>
          <label className="form-field">
            Admin password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password" required maxLength={200} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button primary full" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
        </form>
      </div>
    </div>
  );
}
