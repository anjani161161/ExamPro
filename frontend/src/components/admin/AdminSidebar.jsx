import React from 'react';
import { NavLink } from 'react-router-dom';

const items = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/students', label: 'Students' },
  { to: '/admin/teachers', label: 'Teachers' },
  { to: '/admin/exams', label: 'Exams' }
];

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="brand">
        <div className="logo" />
        <div>
          <h1>ExamPro Admin</h1>
          <div className="subtle" style={{ marginTop: 2 }}>Premium Analytics</div>
        </div>
      </div>

      <nav className="nav">
        {items.map((it) => (
          <NavLink key={it.to} to={it.to} className={({ isActive }) => (isActive ? 'active' : '')}>
            {it.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

