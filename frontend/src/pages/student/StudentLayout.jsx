import React from 'react';
import { Outlet } from 'react-router-dom';
import StudentNav from '../../components/layout/StudentNav.jsx';

export default function StudentLayout() {
  return (
    <div className="app-shell">
      <StudentNav />
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}

