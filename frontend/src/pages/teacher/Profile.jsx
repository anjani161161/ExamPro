import React from 'react';
import { getProfile } from '../../api/userApi.js';

export default function Profile() {
  const [profile, setProfile] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setError('');
        const user = await getProfile();
        if (!alive) return;
        setProfile(user);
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

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p className="subtle">Teacher profile information</p>
        </div>
      </div>

      {loading && <div className="muted">Loading...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && profile && (
        <div className="card">
          <div className="row" style={{ gap: 16, alignItems: 'flex-start' }}>
            <div>
              <div className="muted small">Name</div>
              <div style={{ fontWeight: 700 }}>{profile.name}</div>

              <div style={{ height: 10 }} />

              <div className="muted small">Email</div>
              <div>{profile.email}</div>

              <div style={{ height: 10 }} />

              <div className="muted small">Role</div>
              <div>{profile.role}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
