import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.jsx';

export default function TeacherSidebar() {
  const { user, logout } = React.useContext(AuthContext);
  const navigate = useNavigate();

  const items = [
    { to: '/teacher', label: 'Dashboard' },
    { to: '/teacher/create-exam', label: 'Create Exam' },
    { to: '/teacher/manage-exams', label: 'Manage Exams' },
    { to: '/teacher/question-bank', label: 'Question Bank' },
    { to: '/teacher/student-results', label: 'Student Results' },
    { to: '/teacher/publish-results', label: 'Publish Results' },
    { to: '/teacher/attendance', label: 'Attendance' },
    { to: '/teacher/profile', label: 'Profile' }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="brand">ExamPro</div>
        <div className="muted small">Role: {user?.role}</div>
      </div>

      <nav className="sidebar-nav">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')}
          >
            {it.label}
          </NavLink>
        ))}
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

