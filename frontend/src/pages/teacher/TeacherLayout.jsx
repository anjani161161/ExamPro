import React from 'react';
import { Outlet } from 'react-router-dom';
import TeacherSidebar from '../../components/layout/TeacherSidebar.jsx';
import '../../styles/studentTheme.css';

export default function TeacherLayout() {
  return (
    <div className="app-shell">
      <TeacherSidebar />
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}

