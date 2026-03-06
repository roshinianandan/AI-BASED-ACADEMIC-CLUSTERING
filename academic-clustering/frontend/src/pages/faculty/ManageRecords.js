import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const initialForm = {
  studentId: '', studentName: '', department: '', term: '',
  attendance: '', cgpa: '', internalMarks: '', backlogs: 0
};

const ManageRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [filters, setFilters] = useState({ search: '', cluster: '', department: '' });

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.cluster) params.cluster = filters.cluster;
      if (filters.department) params.department = filters.department;
      const res = await api.get('/records', { params });
      setRecords(res.data.records);
    } catch (err) {
      toast.error('Failed to load records');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  const openCreate = () => {
    setEditRecord(null);
    setFormData(initialForm);
    setShowModal(true);
  };

  const openEdit = (rec) => {
    setEditRecord(rec);
    setFormData({
      studentId: rec.studentId, studentName: rec.studentName,
      department: rec.department, term: rec.term,
      attendance: rec.attendance, cgpa: rec.cgpa,
      internalMarks: rec.internalMarks, backlogs: rec.backlogs
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editRecord) {
        await api.put(`/records/${editRecord._id}`, formData);
        toast.success('Record updated successfully');
      } else {
        await api.post('/records', formData);
        toast.success('Record added successfully');
      }
      setShowModal(false);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const deleteRecord = async (id, name) => {
    if (!window.confirm(`Delete record for "${name}"?`)) return;
    try {
      await api.delete(`/records/${id}`);
      toast.success('Record deleted');
      fetchRecords();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Information Technology', 'Mathematics', 'Physics'];
  const terms = ['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'];

  return (
    <div className="container page-container">
      <div className="page-header d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Academic Records</h1>
          <p className="page-subtitle">Manage student performance records</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <i className="bi bi-plus-circle me-2"></i>Add Record
        </button>
      </div>

      {/* Filters */}
      <div className="form-card mb-4">
        <div className="row g-3">
          <div className="col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                className="form-control border-start-0"
                placeholder="Search student name or ID..."
                value={filters.search}
                onChange={e => setFilters({...filters, search: e.target.value})}
              />
            </div>
          </div>
          <div className="col-md-3">
            <select className="form-select" value={filters.cluster} onChange={e => setFilters({...filters, cluster: e.target.value})}>
              <option value="">All Clusters</option>
              <option value="A">A – High Performer</option>
              <option value="B">B – Medium Performer</option>
              <option value="C">C – Low Performer</option>
            </select>
          </div>
          <div className="col-md-3">
            <select className="form-select" value={filters.department} onChange={e => setFilters({...filters, department: e.target.value})}>
              <option value="">All Departments</option>
              {departments.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="col-md-2 d-flex align-items-center">
            <small className="text-muted">{records.length} records</small>
          </div>
        </div>
      </div>

      <div className="data-table">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Student</th>
                <th>Department</th>
                <th>Term</th>
                <th>CGPA</th>
                <th>Attendance</th>
                <th>Internal</th>
                <th>Backlogs</th>
                <th>Cluster</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="text-center py-4"><div className="spinner-border text-primary"></div></td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-5 text-muted">
                  <i className="bi bi-journal-x fs-2 d-block mb-2"></i>No records found
                </td></tr>
              ) : records.map(r => (
                <tr key={r._id}>
                  <td>
                    <div className="fw-600" style={{ fontSize: '0.9rem' }}>{r.studentName}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>{r.studentId}</div>
                  </td>
                  <td style={{ fontSize: '0.875rem' }}>{r.department}</td>
                  <td style={{ fontSize: '0.875rem' }}>{r.term}</td>
                  <td>
                    <span className="fw-700" style={{ color: r.cgpa >= 8 ? '#00c896' : r.cgpa >= 6.5 ? '#cc8800' : '#ff4757' }}>
                      {r.cgpa}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.875rem' }}>{r.attendance}%</span>
                  </td>
                  <td style={{ fontSize: '0.875rem' }}>{r.internalMarks}</td>
                  <td>
                    <span className={`badge ${r.backlogs > 0 ? 'bg-danger' : 'bg-success'}`}>
                      {r.backlogs}
                    </span>
                  </td>
                  <td>
                    <span className={`cluster-badge cluster-${r.cluster}`}>
                      {r.cluster} – {r.clusterLabel}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => openEdit(r)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deleteRecord(r._id, r.studentName)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className={`bi bi-${editRecord ? 'pencil' : 'plus-circle'} me-2`}></i>
                  {editRecord ? 'Edit Academic Record' : 'Add Academic Record'}
                </h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Student ID *</label>
                      <input className="form-control" value={formData.studentId} onChange={e => setFormData({...formData, studentId: e.target.value})} placeholder="e.g. CS2024001" required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Student Name *</label>
                      <input className="form-control" value={formData.studentName} onChange={e => setFormData({...formData, studentName: e.target.value})} placeholder="Full name" required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Department *</label>
                      <select className="form-select" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} required>
                        <option value="">Select Department</option>
                        {departments.map(d => <option key={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Term *</label>
                      <select className="form-select" value={formData.term} onChange={e => setFormData({...formData, term: e.target.value})} required>
                        <option value="">Select Term</option>
                        {terms.map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">CGPA (0-10) *</label>
                      <input type="number" min="0" max="10" step="0.01" className="form-control" value={formData.cgpa} onChange={e => setFormData({...formData, cgpa: e.target.value})} required />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Attendance % *</label>
                      <input type="number" min="0" max="100" className="form-control" value={formData.attendance} onChange={e => setFormData({...formData, attendance: e.target.value})} required />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Internal Marks *</label>
                      <input type="number" min="0" max="100" className="form-control" value={formData.internalMarks} onChange={e => setFormData({...formData, internalMarks: e.target.value})} required />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Backlogs *</label>
                      <input type="number" min="0" className="form-control" value={formData.backlogs} onChange={e => setFormData({...formData, backlogs: parseInt(e.target.value) || 0})} required />
                    </div>
                  </div>
                  <div className="alert alert-info mt-3 mb-0" style={{ fontSize: '0.8rem', borderRadius: 10 }}>
                    <i className="bi bi-info-circle me-2"></i>
                    <strong>Cluster logic:</strong> A (CGPA≥8, Att≥75%, Int≥70, Backlogs=0) | B (CGPA≥6.5, Att≥65%, Backlogs≤1) | C (else)
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">
                    <i className={`bi bi-${editRecord ? 'check2' : 'plus'} me-2`}></i>
                    {editRecord ? 'Update Record' : 'Add Record'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageRecords;
