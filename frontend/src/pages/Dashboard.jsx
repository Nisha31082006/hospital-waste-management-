import { useState, useEffect } from 'react';
import api from '../services/api';

const getFillClass = (level) => {
  if (level >= 80) return 'critical';
  if (level >= 70) return 'warning';
  return 'normal';
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
};

const formatTime = (timeStr) => {
  if (!timeStr) return '—';
  const [h, m] = timeStr.split(':');
  const hr = parseInt(h);
  return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};

const FillBar = ({ level }) => {
  const cls = getFillClass(level);
  return (
    <div className="fill-bar-wrap">
      <div className="fill-bar">
        <div className={`fill-bar-inner ${cls}`} style={{ width: `${level}%` }} />
      </div>
      <span className={`fill-pct ${cls}`}>{level}%</span>
    </div>
  );
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard');
      setData(res.data.data);
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="loading-container">
      <div className="spinner" />
      <span>Loading dashboard...</span>
    </div>
  );

  if (!data) return <div className="empty-state"><p>Failed to load dashboard.</p></div>;

  const { stats, recentPickups, recentNotifications, recentBinActivity, criticalBinList } = data;

  return (
    <div>
      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">🏢</div>
          <div className="stat-info">
            <h3>{stats.totalWards}</h3>
            <p>Total Wards</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">👷</div>
          <div className="stat-info">
            <h3>{stats.totalStaff}</h3>
            <p>Total Staff</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">🗑️</div>
          <div className="stat-info">
            <h3>{stats.totalBins}</h3>
            <p>Total Bins</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">📋</div>
          <div className="stat-info">
            <h3>{stats.totalPickups}</h3>
            <p>Total Pickups</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">⚠️</div>
          <div className="stat-info">
            <h3>{stats.criticalBins}</h3>
            <p>Critical Bins (≥80%)</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon teal">🔔</div>
          <div className="stat-info">
            <h3>{stats.unreadNotifications}</h3>
            <p>Unread Notifications</p>
          </div>
        </div>
      </div>

      {/* Critical Alerts */}
      {criticalBinList.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <h3>🚨 Critical Alerts</h3>
            <span className="badge badge-critical">{criticalBinList.length} Critical</span>
          </div>
          <div className="card-body" style={{ padding: '12px 24px' }}>
            {criticalBinList.map(bin => (
              <div key={bin.id} className="critical-alert">
                <span>🔴</span>
                <div>
                  <strong>{bin.bin_code}</strong> at {bin.location}
                  {bin.ward_name && ` — ${bin.ward_name}`} is at <strong>{bin.fill_level}%</strong> fill level.
                  {bin.staff_name && ` Assigned to: ${bin.staff_name}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        {/* Recent Notifications */}
        <div className="card">
          <div className="card-header">
            <h3>🔔 Latest Notifications</h3>
          </div>
          <div className="card-body">
            {recentNotifications.length === 0
              ? <div className="empty-state"><p>No notifications yet.</p></div>
              : recentNotifications.map(n => (
                <div key={n.id} className={`notif-item${!n.is_read ? ' notif-unread' : ''}`}>
                  <div className={`notif-dot ${n.type}`} />
                  <div>
                    <div className="notif-msg">{n.message}</div>
                    <div className="notif-time">
                      {new Date(n.created_at).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Recent Bin Activity */}
        <div className="card">
          <div className="card-header">
            <h3>🗑️ Recent Bin Activity</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {recentBinActivity.length === 0
              ? <div className="empty-state"><p>No recent activity.</p></div>
              : (
                <table>
                  <thead>
                    <tr>
                      <th>Bin</th>
                      <th>Location</th>
                      <th>Fill Level</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBinActivity.map(bin => (
                      <tr key={bin.id}>
                        <td><strong>{bin.bin_code}</strong></td>
                        <td style={{ fontSize:12, color:'var(--text-muted)', maxWidth:150, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{bin.location}</td>
                        <td><FillBar level={bin.fill_level} /></td>
                        <td>
                          <span className={`badge status-${bin.status?.toLowerCase().replace(' ','-')}`}>
                            {bin.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            }
          </div>
        </div>

        {/* Recent Pickups */}
        <div className="card full-width">
          <div className="card-header">
            <h3>📋 Recent Pickups</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {recentPickups.length === 0
              ? <div className="empty-state"><p>No pickups recorded yet.</p></div>
              : (
                <table>
                  <thead>
                    <tr>
                      <th>Pickup ID</th>
                      <th>Bin</th>
                      <th>Staff</th>
                      <th>Ward</th>
                      <th>Waste Type</th>
                      <th>Date</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPickups.map(p => (
                      <tr key={p.id}>
                        <td>#PH-{String(p.id).padStart(4,'0')}</td>
                        <td><strong>{p.bin_code}</strong></td>
                        <td>{p.staff_name}</td>
                        <td>{p.ward_name || '—'}</td>
                        <td>
                          <span className="badge badge-blue">{p.waste_type}</span>
                        </td>
                        <td>{formatDate(p.pickup_date)}</td>
                        <td>{formatTime(p.pickup_time)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            }
          </div>
        </div>
      </div>
    </div>
  );
}
