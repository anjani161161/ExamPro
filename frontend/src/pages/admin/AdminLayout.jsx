import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.jsx';
import AdminSidebar from '../../components/admin/AdminSidebar.jsx';
import '../../styles/adminTheme.css';

export default function AdminLayout() {
  const { user, logout } = React.useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="admin-shell">
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <p className="page-title">
              {location.pathname.startsWith('/admin') ? 'Admin Dashboard' : 'Admin'}
            </p>
            <div className="subtle">Welcome, {user?.name}</div>
          </div>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button
              className="btn"
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
            >
              Logout
            </button>
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  );
}

