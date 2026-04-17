import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/personnel', label: 'Personnel', icon: '👥' },
    { path: '/ai-insights', label: 'AI Insights', icon: '🧠' },
    { path: '/reports', label: 'Reports', icon: '📈' },
  ];

  const getInitials = (name: string) =>
    name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">C</div>
          <div className="sidebar-brand-text">
            <div className="sidebar-brand-name">CADRE</div>
            <div className="sidebar-brand-desc">Defense HR Intelligence</div>
          </div>
        </div>

        <div className="sidebar-section">Main Menu</div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-section" style={{ marginTop: 8 }}>System</div>
        <div className="sidebar-nav">
          <div className="sidebar-link" style={{ cursor: 'default', opacity: 0.4 }}>
            <span className="sidebar-link-icon">⚙️</span>
            <span>Settings</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user ? getInitials(user.full_name) : 'U'}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.full_name || 'User'}</div>
              <div className="sidebar-user-role">{user?.role || 'unknown'}</div>
            </div>
          </div>
          <button className="sidebar-signout" onClick={logout}>
            ↩ Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
