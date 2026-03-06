import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'student', studentId: '', department: ''
  });

  const fetchUsers = useCallback(async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const res = await api.get('/users', { params });
      setUsers(res.data.users);
    } catch (err) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openCreate = () => {
    setEditUser(null);
    setFormData({ name: '', email: '', password: '', role: 'student', studentId: '', department: '' });
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditUser(user);
    setFormData({ name: user.name, email: user.email, password: '', role: user.role, studentId: user.studentId || '', department: user.department || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editUser) {
        const payload = { ...formData };
        if (!payload.password) delete payload.password;
        await api.put(`/users/${editUser._id}`, payload);
        toast.success('User updated successfully');
      } else {
        await api.post('/users', formData);
        toast.success('User created successfully');
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const deleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const roleBadge = {
    admin: 'danger',
    faculty: 'info',
    student: 'success'
  };

  return (
    <div className="container page-container">
      <div className="page-header d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Manage Users</h1>
          <p className="page-subtitle">Add, edit, and manage system users</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <i className="bi bi-person-plus me-2"></i>Add User
        </button>
      </div>

      {/* Filters */}
      <div className="form-card mb-4">
        <div className="row g-3">
          <div className="col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search by name, email, or student ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-3">
            <select className="form-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="faculty">Faculty</option>
              <option value="student">Student</option>
            </select>
          </div>
          <div className="col-md-3">
            <span className="text-muted small d-flex align-items-center h-100">
              {users.length} user(s) found
            </span>
          </div>
        </div>
      </div>

      <div className="data-table">
        <table className="table table-hover mb-0">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Student ID</th>
              <th>Department</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-4"><div className="spinner-border text-primary"></div></td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-5 text-muted">
                <i className="bi bi-people fs-2 d-block mb-2"></i>No users found
              </td></tr>
            ) : users.map(user => (
              <tr key={user._id}>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', background: '#1a1f71',
                      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 700, flexShrink: 0
                    }}>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="fw-500">{user.name}</span>
                  </div>
                </td>
                <td className="text-muted" style={{ fontSize: '0.875rem' }}>{user.email}</td>
                <td><span className={`badge bg-${roleBadge[user.role]} text-capitalize`}>{user.role}</span></td>
                <td>{user.studentId || <span className="text-muted">—</span>}</td>
                <td>{user.department || <span className="text-muted">—</span>}</td>
                <td>
                  <span className={`badge ${user.isActive ? 'bg-success' : 'bg-secondary'}`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className="d-flex gap-1">
                    <button className="btn btn-sm btn-outline-primary" onClick={() => openEdit(user)} title="Edit">
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => deleteUser(user._id, user.name)} title="Delete">
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className={`bi bi-${editUser ? 'pencil' : 'person-plus'} me-2`}></i>
                  {editUser ? 'Edit User' : 'Add New User'}
                </h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Full Name *</label>
                      <input className="form-control" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Email *</label>
                      <input type="email" className="form-control" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Password {editUser ? '(leave blank to keep)' : '*'}</label>
                      <input type="password" className="form-control" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required={!editUser} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Role *</label>
                      <select className="form-select" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    {formData.role === 'student' && (
                      <>
                        <div className="col-md-6">
                          <label className="form-label">Student ID</label>
                          <input className="form-control" value={formData.studentId} onChange={e => setFormData({...formData, studentId: e.target.value})} placeholder="e.g. CS2024001" />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Department</label>
                          <input className="form-control" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} placeholder="e.g. Computer Science" />
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">
                    <i className={`bi bi-${editUser ? 'check2' : 'plus'} me-2`}></i>
                    {editUser ? 'Save Changes' : 'Create User'}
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

export default ManageUsers;
