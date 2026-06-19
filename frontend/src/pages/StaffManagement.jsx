import { useState, useEffect } from 'react';
import api from '../services/api';

const emptyForm = { staff_code: '', staff_name: '' };

export default function StaffManagement() {
  const [staff, setStaff] = useState([]);
  const [bins, setBins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editStaff, setEditStaff] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Clean modal
  const [showCleanModal, setShowCleanModal] = useState(false);
  const [cleanStaff, setCleanStaff] = useState(null);
  const [cleanBinId, setCleanBinId] = useState('');
  const [cleaning, setCleaning] = useState(false);

  // Assign bin modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignStaff, setAssignStaff] = useState(null);
  const [assignBinId, setAssignBinId] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [sRes, bRes] = await Promise.all([api.get('/staff'), api.get('/bins')]);
      setStaff(sRes.data.data);
      setBins(bRes.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchStaff = async (q = '') => {
    const res = await api.get('/staff', { params: q ? { search: q } : {} });
    setStaff(res.data.data);
  };

  useEffect(() => {
    const t = setTimeout(() => fetchStaff(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const openAdd = () => {
    setEditStaff(null); setForm(emptyForm); setErrors({}); setShowModal(true);
  };
  const openEdit = (s) => {
    setEditStaff(s);
    setForm({ staff_code: s.staff_code, staff_name: s.staff_name });
    setErrors({}); setShowModal(true);
  };

  const validate = () => {
    const e = {};
    if (!form.staff_code.trim()) e.staff_code = 'Staff code is required';
    if (!form.staff_name.trim()) e.staff_name = 'Staff name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (editStaff) await api.put(`/staff/${editStaff.id}`, form);
      else await api.post('/staff', form);
      setShowModal(false);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving staff.');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (s) => {
    if (deleteConfirm !== s.id) { setDeleteConfirm(s.id); return; }
    try {
      await api.delete(`/staff/${s.id}`);
      setDeleteConfirm(null);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting staff.');
    }
  };

  const handleMarkCleaned = async () => {
    if (!cleanBinId) return alert('Please select a bin.');
    setCleaning(true);
    try {
      await api.post(`/staff/${cleanStaff.id}/clean`, { bin_id: cleanBinId });
      setShowCleanModal(false);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error marking bin as cleaned.');
    } finally { setCleaning(false); }
  };

  const handleAssignBin = async () => {
    if (!assignBinId) return alert('Please select a bin.');
    try {
      await api.post(`/staff/${assignStaff.id}/assign-bin`, { bin_id: assignBinId });
      setShowAssignModal(false);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error assigning bin.');
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN') : '—';
  const formatTime = (t) => {
    if (!t) return '—';
    const [h, m] = t.split(':');
    const hr = parseInt(h);
    return `${hr > 12 ? hr - 12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Staff Management</h1>
          <p className="page-subtitle">Manage waste collection staff members</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Staff</button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text" placeholder="Search staff..."
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span className="text-muted">{staff.length} staff member{staff.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-container"><div className="spinner" /><span>Loading staff...</span></div>
        ) : staff.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👷</div>
            <h3>No staff found</h3>
            <p>Add a staff member to get started.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Staff Code</th>
                  <th>Staff Name</th>
                  <th>Assigned Bin</th>
                  <th>Last Cleaned Bin</th>
                  <th>Last Cleaning Date</th>
                  <th>Last Cleaning Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {staff.map(s => (
                  <tr key={s.id}>
                    <td><span className="badge badge-purple">{s.staff_code}</span></td>
                    <td><strong>{s.staff_name}</strong></td>
                    <td style={{ fontSize: 12 }}>
                      {s.assigned_bin_code
                        ? <><strong>{s.assigned_bin_code}</strong><br /><span className="text-muted">{s.assigned_bin_location}</span></>
                        : <span className="text-muted">Unassigned</span>}
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {s.last_cleaned_bin_code || <span className="text-muted">—</span>}
                    </td>
                    <td style={{ fontSize: 12 }}>{formatDate(s.last_cleaning_date)}</td>
                    <td style={{ fontSize: 12 }}>{formatTime(s.last_cleaning_time)}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-icon"
                          title="Assign Bin"
                          onClick={() => { setAssignStaff(s); setAssignBinId(s.assigned_bin_id || ''); setShowAssignModal(true); }}
                        >🔗</button>
                        <button
                          className="btn-icon"
                          title="Mark Bin as Cleaned"
                          onClick={() => { setCleanStaff(s); setCleanBinId(s.assigned_bin_id || ''); setShowCleanModal(true); }}
                        >✅</button>
                        <button className="btn-icon" title="Edit" onClick={() => openEdit(s)}>✏️</button>
                        <button
                          className={`btn-icon${deleteConfirm === s.id ? ' danger' : ''}`}
                          title={deleteConfirm === s.id ? 'Click again to confirm' : 'Delete'}
                          onClick={() => handleDelete(s)}
                        >{deleteConfirm === s.id ? '⚠️' : '🗑️'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 460 }}>
            <div className="modal-header">
              <h3>{editStaff ? 'Edit Staff Member' : 'Add New Staff Member'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Staff Code <span className="required">*</span></label>
                  <input
                    className={`form-control${errors.staff_code ? ' error' : ''}`}
                    placeholder="e.g. STF021"
                    value={form.staff_code}
                    onChange={e => setForm({ ...form, staff_code: e.target.value })}
                  />
                  {errors.staff_code && <div className="form-error">{errors.staff_code}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Staff Name <span className="required">*</span></label>
                  <input
                    className={`form-control${errors.staff_name ? ' error' : ''}`}
                    placeholder="e.g. Ramesh Kumar"
                    value={form.staff_name}
                    onChange={e => setForm({ ...form, staff_name: e.target.value })}
                  />
                  {errors.staff_name && <div className="form-error">{errors.staff_name}</div>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editStaff ? 'Update Staff' : 'Add Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark Bin Cleaned Modal */}
      {showCleanModal && cleanStaff && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowCleanModal(false)}>
          <div className="modal" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <h3>✅ Mark Bin as Cleaned</h3>
              <button className="modal-close" onClick={() => setShowCleanModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: 16, color: 'var(--text-secondary)', fontSize: 14 }}>
                Staff: <strong>{cleanStaff.staff_name}</strong> ({cleanStaff.staff_code})
              </p>
              <div className="form-group">
                <label className="form-label">Select Bin to Mark as Cleaned</label>
                <select className="form-control" value={cleanBinId} onChange={e => setCleanBinId(e.target.value)}>
                  <option value="">— Select Bin —</option>
                  {bins.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.bin_code} — {b.location} ({b.fill_level}% full)
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ background: '#f0fff4', border: '1px solid #9ae6b4', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#276749' }}>
                ℹ️ This will reset the bin fill level to 0%, update status to Cleaned, record pickup history, and send a notification.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCleanModal(false)}>Cancel</button>
              <button className="btn btn-success" onClick={handleMarkCleaned} disabled={cleaning}>
                {cleaning ? 'Processing...' : '✅ Mark as Cleaned'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Bin Modal */}
      {showAssignModal && assignStaff && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAssignModal(false)}>
          <div className="modal" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <h3>🔗 Assign Bin to Staff</h3>
              <button className="modal-close" onClick={() => setShowAssignModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: 16, color: 'var(--text-secondary)', fontSize: 14 }}>
                Assigning bin to: <strong>{assignStaff.staff_name}</strong>
              </p>
              <div className="form-group">
                <label className="form-label">Select Bin</label>
                <select className="form-control" value={assignBinId} onChange={e => setAssignBinId(e.target.value)}>
                  <option value="">— Select Bin —</option>
                  {bins.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.bin_code} — {b.location} ({b.waste_type})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowAssignModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAssignBin}>Assign Bin</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
