import { useState, useEffect } from 'react';
import api from '../services/api';

const emptyForm = { ward_name: '', floor_number: '' };

export default function WardManagement() {
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editWard, setEditWard] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { fetchWards(); }, []);

  const fetchWards = async (q = '') => {
    try {
      setLoading(true);
      const res = await api.get('/wards', { params: q ? { search: q } : {} });
      setWards(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const t = setTimeout(() => fetchWards(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const openAdd = () => {
    setEditWard(null); setForm(emptyForm); setErrors({}); setShowModal(true);
  };
  const openEdit = (w) => {
    setEditWard(w);
    setForm({ ward_name: w.ward_name, floor_number: w.floor_number });
    setErrors({}); setShowModal(true);
  };

  const validate = () => {
    const e = {};
    if (!form.ward_name.trim()) e.ward_name = 'Ward name is required';
    if (form.floor_number === '' || form.floor_number < 0) e.floor_number = 'Valid floor number required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = { ward_name: form.ward_name, floor_number: Number(form.floor_number) };
      if (editWard) await api.put(`/wards/${editWard.id}`, payload);
      else await api.post('/wards', payload);
      setShowModal(false);
      fetchWards(search);
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving ward.');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (ward) => {
    if (deleteConfirm !== ward.id) { setDeleteConfirm(ward.id); return; }
    try {
      await api.delete(`/wards/${ward.id}`);
      setDeleteConfirm(null);
      fetchWards(search);
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting ward.');
    }
  };

  const floorLabel = (n) => {
    const s = ['th','st','nd','rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]) + ' Floor';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ward Management</h1>
          <p className="page-subtitle">Manage hospital wards and floors</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Ward</button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text" placeholder="Search wards..."
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span className="text-muted">{wards.length} ward{wards.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-container"><div className="spinner" /><span>Loading wards...</span></div>
        ) : wards.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏢</div>
            <h3>No wards found</h3>
            <p>Add a ward to get started.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Ward Name</th>
                  <th>Floor Number</th>
                  <th>Bins Assigned</th>
                  <th>Added On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {wards.map((w, i) => (
                  <tr key={w.id}>
                    <td style={{ color:'var(--text-muted)', fontSize:12 }}>{i + 1}</td>
                    <td><strong>{w.ward_name}</strong></td>
                    <td>
                      <span className="badge badge-blue">{floorLabel(w.floor_number)}</span>
                    </td>
                    <td>
                      <span className="badge badge-green">{w.bin_count} bin{w.bin_count !== 1 ? 's' : ''}</span>
                    </td>
                    <td style={{ fontSize:12, color:'var(--text-muted)' }}>
                      {new Date(w.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon" title="Edit" onClick={() => openEdit(w)}>✏️</button>
                        <button
                          className={`btn-icon${deleteConfirm === w.id ? ' danger' : ''}`}
                          title={deleteConfirm === w.id ? 'Click again to confirm delete' : 'Delete'}
                          onClick={() => handleDelete(w)}
                        >{deleteConfirm === w.id ? '⚠️' : '🗑️'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 460 }}>
            <div className="modal-header">
              <h3>{editWard ? 'Edit Ward' : 'Add New Ward'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Ward Name <span className="required">*</span></label>
                  <input
                    className={`form-control${errors.ward_name ? ' error' : ''}`}
                    placeholder="e.g. Pediatrics Ward"
                    value={form.ward_name}
                    onChange={e => setForm({ ...form, ward_name: e.target.value })}
                  />
                  {errors.ward_name && <div className="form-error">{errors.ward_name}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Floor Number <span className="required">*</span></label>
                  <input
                    type="number" min="0" max="50"
                    className={`form-control${errors.floor_number ? ' error' : ''}`}
                    placeholder="e.g. 2"
                    value={form.floor_number}
                    onChange={e => setForm({ ...form, floor_number: e.target.value })}
                  />
                  {errors.floor_number && <div className="form-error">{errors.floor_number}</div>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editWard ? 'Update Ward' : 'Add Ward'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
