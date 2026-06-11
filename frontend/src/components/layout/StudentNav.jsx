import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.jsx';

export default function StudentNav() {
  const { user, logout } = React.useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="brand">ExamPro</div>
        <div className="muted small">Role: {user?.role}</div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'navlink active' : 'navlink') }>
          Student Dashboard
        </NavLink>
        <NavLink to="/dashboard/exams" className={({ isActive }) => (isActive ? 'navlink active' : 'navlink') }>
          Available Exams
        </NavLink>
        <NavLink to="/dashboard/results" className={({ isActive }) => (isActive ? 'navlink active' : 'navlink') }>
          Results
        </NavLink>
        <NavLink to="/dashboard/leaderboard" className={({ isActive }) => (isActive ? 'navlink active' : 'navlink') }>
          Leaderboard
        </NavLink>
        <NavLink to="/dashboard/profile" className={({ isActive }) => (isActive ? 'navlink active' : 'navlink') }>
          Profile
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <button
          className="btn btn-secondary"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

