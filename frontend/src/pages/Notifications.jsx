import { useState, useEffect } from 'react';
import api from '../services/api';

const typeConfig = {
  critical: { label: 'Critical', badgeClass: 'badge-critical', icon: '🔴', borderColor: '#fca5a5', bg: '#fff5f5' },
  warning:  { label: 'Warning',  badgeClass: 'badge-warning',  icon: '🟡', borderColor: '#fcd34d', bg: '#fffbeb' },
  info:     { label: 'Info',     badgeClass: 'badge-info',     icon: '🔵', borderColor: '#93c5fd', bg: '#eff6ff' },
};

const formatDateTime = (dt) => {
  const d = new Date(dt);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
};

const formatDate = (dt) => new Date(dt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
const formatTime = (dt) => new Date(dt).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', hour12:true });

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => { fetchNotifications(); }, [filter]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = filter !== 'All' ? { filter: filter.toLowerCase() } : {};
      const res = await api.get('/notifications', { params });
      setNotifications(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
    } catch (e) { console.error(e); }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await api.patch('/notifications/mark-all-read');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (e) { console.error(e); }
    finally { setMarkingAll(false); }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;
  const counts = {
    critical: notifications.filter(n => n.type === 'critical').length,
    warning: notifications.filter(n => n.type === 'warning').length,
    info: notifications.filter(n => n.type === 'info').length,
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">System alerts and activity notifications</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {unreadCount > 0 && (
            <button className="btn btn-outline" onClick={handleMarkAllRead} disabled={markingAll}>
              {markingAll ? 'Marking...' : `✓ Mark All Read (${unreadCount})`}
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { key: 'All', label: 'All', count: notifications.length, icon: '🔔', color: '#dbeafe' },
          { key: 'Critical', label: 'Critical', count: counts.critical, icon: '🔴', color: '#fee2e2' },
          { key: 'Warning', label: 'Warning', count: counts.warning, icon: '🟡', color: '#fef3c7' },
          { key: 'Info', label: 'Info', count: counts.info, icon: '🔵', color: '#dbeafe' },
        ].map(item => (
          <div
            key={item.key}
            onClick={() => setFilter(item.key)}
            style={{
              background: filter === item.key ? item.color : 'white',
              border: `2px solid ${filter === item.key ? 'var(--primary)' : 'var(--border)'}`,
              borderRadius: 'var(--radius)',
              padding: '16px 20px',
              cursor: 'pointer',
              transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: 12,
            }}
          >
            <span style={{ fontSize: 24 }}>{item.icon}</span>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{item.count}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{item.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Notifications Table */}
      <div className="card">
        <div className="card-header">
          <h3>
            {filter === 'All' ? 'All Notifications' : `${filter} Notifications`}
            {unreadCount > 0 && (
              <span className="badge badge-critical" style={{ marginLeft: 10, fontSize: 11 }}>
                {unreadCount} unread
              </span>
            )}
          </h3>
        </div>

        {loading ? (
          <div className="loading-container"><div className="spinner" /><span>Loading notifications...</span></div>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔔</div>
            <h3>No notifications</h3>
            <p>System notifications will appear here.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Message</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map(n => {
                  const cfg = typeConfig[n.type] || typeConfig.info;
                  return (
                    <tr
                      key={n.id}
                      style={{
                        background: !n.is_read ? cfg.bg : undefined,
                        borderLeft: !n.is_read ? `3px solid ${cfg.borderColor}` : '3px solid transparent',
                      }}
                    >
                      <td style={{ fontWeight: 600, color: 'var(--text-muted)', fontSize: 12 }}>
                        #{String(n.id).padStart(4, '0')}
                      </td>
                      <td>
                        <span className={`badge ${cfg.badgeClass}`}>
                          {cfg.icon} {cfg.label}
                        </span>
                      </td>
                      <td style={{ fontSize: 13, lineHeight: 1.5, maxWidth: 420 }}>
                        {n.message}
                      </td>
                      <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{formatDate(n.created_at)}</td>
                      <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{formatTime(n.created_at)}</td>
                      <td>
                        {n.is_read
                          ? <span className="badge badge-gray">Read</span>
                          : <span className="badge badge-blue">Unread</span>}
                      </td>
                      <td>
                        {!n.is_read && (
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => handleMarkRead(n.id)}
                          >
                            Mark Read
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
