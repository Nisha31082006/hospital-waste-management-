import { useState, useEffect } from 'react';
import api from '../services/api';

const WASTE_TYPES = ['General','Infectious','Sharps','Pharmaceutical','Chemical','Radioactive','Pathological'];

const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—';
const formatTime = (t) => {
  if (!t) return '—';
  const [h, m] = t.split(':');
  const hr = parseInt(h);
  return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};

export default function PickupHistory() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState('desc');

  useEffect(() => { fetchPickups(); }, []);

  const fetchPickups = async (s = search, f = filter, so = sort) => {
    try {
      setLoading(true);
      const params = { sort: so };
      if (s) params.search = s;
      if (f !== 'All') params.filter = f;
      const res = await api.get('/pickups', { params });
      setPickups(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const t = setTimeout(() => fetchPickups(search, filter, sort), 300);
    return () => clearTimeout(t);
  }, [search, filter, sort]);

  const wasteTypeBadge = (type) => {
    const colors = {
      General: 'badge-gray', Infectious: 'badge-red', Sharps: 'badge-warning',
      Pharmaceutical: 'badge-blue', Chemical: 'badge-yellow',
      Radioactive: 'badge-purple', Pathological: 'badge-green'
    };
    return colors[type] || 'badge-gray';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Pickup History</h1>
          <p className="page-subtitle">Complete log of all bin pickup and cleaning activities</p>
        </div>
        <span className="badge badge-blue" style={{ fontSize: 13, padding: '6px 14px' }}>
          {pickups.length} Records
        </span>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text" placeholder="Search by bin, staff, ward..."
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="All">All Waste Types</option>
          {WASTE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="filter-select" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-container"><div className="spinner" /><span>Loading pickup history...</span></div>
        ) : pickups.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No pickup records found</h3>
            <p>Pickup records will appear here after staff mark bins as cleaned.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Pickup ID</th>
                  <th>Bin ID</th>
                  <th>Staff Name</th>
                  <th>Ward Name</th>
                  <th>Waste Type</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {pickups.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary)' }}>
                      #PH-{String(p.id).padStart(4, '0')}
                    </td>
                    <td><strong>{p.bin_code || `BIN-${p.bin_id}`}</strong></td>
                    <td>{p.staff_name || '—'}</td>
                    <td style={{ fontSize: 12 }}>{p.ward_name || '—'}</td>
                    <td>
                      <span className={`badge ${wasteTypeBadge(p.waste_type)}`}>{p.waste_type}</span>
                    </td>
                    <td style={{ fontSize: 13 }}>{formatDate(p.pickup_date)}</td>
                    <td style={{ fontSize: 13 }}>{formatTime(p.pickup_time)}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
