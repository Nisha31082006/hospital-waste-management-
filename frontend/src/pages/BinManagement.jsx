import { useState, useEffect } from 'react';
import api from '../services/api';

const WASTE_TYPES = ['General','Infectious','Sharps','Pharmaceutical','Chemical','Radioactive','Pathological'];
const STATUSES = ['Active','Full','Cleaned','Under Maintenance'];
const BIN_COLORS = ['Black','Yellow','Red','Blue','Brown','Orange','Purple','Green','White'];

const getFillClass = (level) => {
  if (level >= 80) return 'critical';
  if (level >= 70) return 'warning';
  return 'normal';
};

const FillBar = ({ level }) => {
  const cls = getFillClass(level);
  return (
    <div className="fill-bar-wrap">
      <div className="fill-bar">
        <div className={`fill-bar-inner ${cls}`} style={{ width:`${level}%` }} />
      </div>
      <span className={`fill-pct ${cls}`}>{level}%</span>
    </div>
  );
};

const emptyForm = {
  bin_code:'', waste_type:'General', fill_level:0,
  location:'', bin_color:'Black', ward_id:'', assigned_staff_id:'', status:'Active'
};

export default function BinManagement() {
  const [bins, setBins] = useState([]);
  const [wards, setWards] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editBin, setEditBin] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignBin, setAssignBin] = useState(null);
  const [assignStaffId, setAssignStaffId] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [binsRes, wardsRes, staffRes] = await Promise.all([
        api.get('/bins'), api.get('/wards'), api.get('/staff')
      ]);
      setBins(binsRes.data.data);
      setWards(wardsRes.data.data);
      setStaff(staffRes.data.data);
    } catch (e) {
      console.error(e);
    } finally { setLoading(false); }
  };

  const fetchBins = async () => {
    const params = {};
    if (search) params.search = search;
    if (filter !== 'All') params.filter = filter;
    if (statusFilter !== 'All') params.status = statusFilter;
    const res = await api.get('/bins', { params });
    setBins(res.data.data);
  };

  useEffect(() => {
    const t = setTimeout(() => fetchBins(), 300);
    return () => clearTimeout(t);
  }, [search, filter, statusFilter]);

  const openAdd = () => {
    setEditBin(null);
    setForm(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (bin) => {
    setEditBin(bin);
    setForm({
      bin_code: bin.bin_code,
      waste_type: bin.waste_type,
      fill_level: bin.fill_level,
      location: bin.location,
      bin_color: bin.bin_color,
      ward_id: bin.ward_id || '',
      assigned_staff_id: bin.assigned_staff_id || '',
      status: bin.status
    });
    setErrors({});
    setShowModal(true);
  };

  const validate = () => {
    const e = {};
    if (!form.bin_code.trim()) e.bin_code = 'Bin code is required';
    if (!form.location.trim()) e.location = 'Location is required';
    if (form.fill_level < 0 || form.fill_level > 100) e.fill_level = 'Must be 0-100';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        fill_level: Number(form.fill_level),
        ward_id: form.ward_id || null,
        assigned_staff_id: form.assigned_staff_id || null
      };
      if (editBin) {
        await api.put(`/bins/${editBin.id}`, payload);
      } else {
        await api.post('/bins', payload);
      }
      setShowModal(false);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving bin.');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (bin) => {
    if (deleteConfirm !== bin.id) { setDeleteConfirm(bin.id); return; }
    try {
      await api.delete(`/bins/${bin.id}`);
      setDeleteConfirm(null);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting bin.');
    }
  };

  const handleAssign = async () => {
    if (!assignStaffId) return;
    try {
      await api.post(`/bins/${assignBin.id}/assign`, { staff_id: assignStaffId });
      setShowAssignModal(false);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error assigning staff.');
    }
  };

  const getStatusClass = (status) => {
    const map = { Active:'status-active', Full:'status-full', Cleaned:'status-cleaned', 'Under Maintenance':'status-maintenance' };
    return map[status] || 'badge-gray';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bin Management</h1>
          <p className="page-subtitle">Manage all hospital waste bins</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          + Add Bin
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search bins..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="All">All Waste Types</option>
          {WASTE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="text-muted">{bins.length} bin{bins.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-container"><div className="spinner" /><span>Loading bins...</span></div>
        ) : bins.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🗑️</div>
            <h3>No bins found</h3>
            <p>Add a bin or adjust your search filters.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Bin ID</th>
                  <th>Waste Type</th>
                  <th>Fill Level</th>
                  <th>Location</th>
                  <th>Color</th>
                  <th>Ward</th>
                  <th>Assigned Staff</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bins.map(bin => (
                  <tr key={bin.id}>
                    <td><strong>{bin.bin_code}</strong></td>
                    <td><span className="badge badge-blue">{bin.waste_type}</span></td>
                    <td><FillBar level={bin.fill_level} /></td>
                    <td style={{ maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:12 }}>
                      {bin.location}
                    </td>
                    <td>
                      <span style={{
                        display:'inline-flex', alignItems:'center', gap:6,
                        fontSize:12, fontWeight:600
                      }}>
                        <span style={{
                          width:12, height:12, borderRadius:'50%',
                          background: bin.bin_color.toLowerCase(),
                          border:'1px solid rgba(0,0,0,0.2)',
                          flexShrink:0
                        }} />
                        {bin.bin_color}
                      </span>
                    </td>
                    <td style={{ fontSize:12 }}>{bin.ward_name || '—'}</td>
                    <td style={{ fontSize:12 }}>{bin.staff_name || <span className="text-muted">Unassigned</span>}</td>
                    <td>
                      <span className={`badge ${getStatusClass(bin.status)}`}>{bin.status}</span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-icon"
                          title="Assign Staff"
                          onClick={() => { setAssignBin(bin); setAssignStaffId(bin.assigned_staff_id || ''); setShowAssignModal(true); }}
                        >👥</button>
                        <button className="btn-icon" title="Edit" onClick={() => openEdit(bin)}>✏️</button>
                        <button
                          className={`btn-icon${deleteConfirm === bin.id ? ' danger' : ''}`}
                          title={deleteConfirm === bin.id ? 'Click again to confirm' : 'Delete'}
                          onClick={() => handleDelete(bin)}
                        >{deleteConfirm === bin.id ? '⚠️' : '🗑️'}</button>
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
          <div className="modal">
            <div className="modal-header">
              <h3>{editBin ? 'Edit Bin' : 'Add New Bin'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Bin Code <span className="required">*</span></label>
                    <input className={`form-control${errors.bin_code?' error':''}`}
                      value={form.bin_code} onChange={e => setForm({...form, bin_code: e.target.value})}
                      placeholder="e.g. BIN051" />
                    {errors.bin_code && <div className="form-error">{errors.bin_code}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Waste Type <span className="required">*</span></label>
                    <select className="form-control" value={form.waste_type}
                      onChange={e => setForm({...form, waste_type: e.target.value})}>
                      {WASTE_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Location <span className="required">*</span></label>
                  <input className={`form-control${errors.location?' error':''}`}
                    value={form.location} onChange={e => setForm({...form, location: e.target.value})}
                    placeholder="e.g. Ward A - Room 101" />
                  {errors.location && <div className="form-error">{errors.location}</div>}
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Fill Level (%) <span className="required">*</span></label>
                    <input type="number" min="0" max="100"
                      className={`form-control${errors.fill_level?' error':''}`}
                      value={form.fill_level}
                      onChange={e => setForm({...form, fill_level: e.target.value})} />
                    {errors.fill_level && <div className="form-error">{errors.fill_level}</div>}
                    {form.fill_level >= 80 && <div style={{ color:'var(--danger)', fontSize:11, marginTop:4 }}>🔴 Critical level</div>}
                    {form.fill_level >= 70 && form.fill_level < 80 && <div style={{ color:'var(--warning)', fontSize:11, marginTop:4 }}>🟡 Warning level</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bin Color</label>
                    <select className="form-control" value={form.bin_color}
                      onChange={e => setForm({...form, bin_color: e.target.value})}>
                      {BIN_COLORS.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Ward</label>
                    <select className="form-control" value={form.ward_id}
                      onChange={e => setForm({...form, ward_id: e.target.value})}>
                      <option value="">— Select Ward —</option>
                      {wards.map(w => <option key={w.id} value={w.id}>{w.ward_name} (Floor {w.floor_number})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assign Staff</label>
                    <select className="form-control" value={form.assigned_staff_id}
                      onChange={e => setForm({...form, assigned_staff_id: e.target.value})}>
                      <option value="">— Unassigned —</option>
                      {staff.map(s => <option key={s.id} value={s.id}>{s.staff_name} ({s.staff_code})</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={form.status}
                    onChange={e => setForm({...form, status: e.target.value})}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editBin ? 'Update Bin' : 'Add Bin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Staff Modal */}
      {showAssignModal && assignBin && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAssignModal(false)}>
          <div className="modal" style={{ maxWidth:400 }}>
            <div className="modal-header">
              <h3>Assign Staff to {assignBin.bin_code}</h3>
              <button className="modal-close" onClick={() => setShowAssignModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Select Staff Member</label>
                <select className="form-control" value={assignStaffId}
                  onChange={e => setAssignStaffId(e.target.value)}>
                  <option value="">— Unassigned —</option>
                  {staff.map(s => <option key={s.id} value={s.id}>{s.staff_name} ({s.staff_code})</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowAssignModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAssign}>Assign</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
