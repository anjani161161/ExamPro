import React from 'react';

export default function EmptyAdmin({ title }) {
  return (
    <div className="card">
      <div className="kpi-label">{title || 'Admin section'}</div>
      <div className="subtle" style={{ marginTop: 8 }}>This section will be implemented with real CRUD APIs.</div>
    </div>
  );
}

