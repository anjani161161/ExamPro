import React from 'react';

import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.jsx';

export default function StudentDashboard() {
  const { user } = React.useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Student Dashboard</h1>
          <p className="subtle">Welcome back, {user?.name}</p>
        </div>
        <button className="btn" onClick={() => navigate('/dashboard/results')}>
          View My Results
        </button>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Analytics</h3>
          <p className="subtle">Cards scaffolded (fetch via API in next step).</p>
        </div>
        <div className="card">
          <h3>Premium SaaS UI</h3>
          <p className="subtle">Dark mode + responsive layout supported.</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3>Upcoming Exams</h3>
        <p className="subtle">Will be populated from /api/exams in next step.</p>
      </div>
    </div>
  );
}

