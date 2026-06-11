import React from 'react';

import { fetchMyResults } from '../../api/resultsApi.js';
import { getProfile, updateProfile } from '../../api/userApi.js';

export default function Profile() {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');
  const [form, setForm] = React.useState({ name: '', password: '' });

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const me = await getProfile();
        if (!alive) return;
        setUser(me);
        setForm({ name: me.name || '', password: '' });
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e.message || 'Failed to load profile');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function onSave(e) {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {};
      if (form.name && form.name !== user?.name) payload.name = form.name;
      if (form.password && form.password.trim()) payload.password = form.password;

      const updated = await updateProfile(payload);
      setUser(updated);
      setForm((p) => ({ ...p, password: '' }));
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p className="subtle">Manage your account details.</p>
        </div>
      </div>

      {loading && <div className="muted">Loading...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && user && (
        <div className="grid-2">
          <div className="card">
            <h3>Account</h3>
            <div className="profile-meta">
              <div><b>Name:</b> {user.name}</div>
              <div><b>Email:</b> {user.email}</div>
              <div><b>Role:</b> {user.role}</div>
            </div>
          </div>

          <div className="card">
            <h3>Update Profile</h3>
            <form onSubmit={onSave} className="form">
              <label className="label">
                Name
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </label>

              <label className="label">
                New Password
                <input
                  className="input"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                />
              </label>

              <button className="btn" type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

