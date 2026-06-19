import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const navItems = [
  { path: '/dashboard', icon: '🏥', label: 'Dashboard' },
  { path: '/bins', icon: '🗑️', label: 'Bin Management' },
  { path: '/wards', icon: '🏢', label: 'Ward Management' },
  { path: '/staff', icon: '👷', label: 'Staff Management' },
  { path: '/pickups', icon: '📋', label: 'Pickup History' },
  { path: '/notifications', icon: '🔔', label: 'Notifications' },
];

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/bins': 'Bin Management',
  '/wards': 'Ward Management',
  '/staff': 'Staff Management',
  '/pickups': 'Pickup History',
  '/notifications': 'Notifications',
};

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pageTitle = pageTitles[location.pathname] || 'Hospital WMS';

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/notifications/unread-count');
      setUnreadCount(res.data.count);
    } catch (_) {}
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div className="layout">
      {sidebarOpen && (
        <div
          style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',zIndex:99 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <h2>🏥 Hospital WMS</h2>
          <span>Waste Management System</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => isActive ? 'active' : ''}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.path === '/notifications' && unreadCount > 0 && (
                <span className="notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
              )}
            </NavLink>
          ))}
          <div className="sidebar-divider" />
          <button className="sidebar-logout-btn" onClick={handleLogout}>
            <span className="nav-icon">🚪</span>
            Logout
          </button>
        </nav>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <button
              onClick={() => setSidebarOpen(o => !o)}
              style={{ display:'none', background:'none', border:'none', fontSize:22, cursor:'pointer', color:'var(--text-secondary)' }}
              className="menu-btn"
            >
              ☰
            </button>
            <div>
              <div className="topbar-title">{pageTitle}</div>
              <div className="topbar-date">{dateStr}</div>
            </div>
          </div>
          <div className="topbar-right">
            <div className="topbar-user">
              <div className="user-avatar">
                {user?.username?.[0]?.toUpperCase() || 'A'}
              </div>
              <div>
                <div style={{ fontWeight:600, fontSize:14 }}>{user?.username}</div>
                <div style={{ fontSize:11, color:'var(--text-muted)', textTransform:'capitalize' }}>{user?.role}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
