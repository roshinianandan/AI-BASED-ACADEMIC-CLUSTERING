import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(formData.email, formData.password);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'faculty') navigate('/faculty/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const seedAdmin = async () => {
    setSeeding(true);
    try {
      await api.post('/auth/seed');
      toast.success('Admin created! Email: admin@academic.com | Password: admin123');
      setFormData({ email: 'admin@academic.com', password: 'admin123' });
    } catch (err) {
      toast.info(err.response?.data?.message || 'Seed failed');
    } finally {
      setSeeding(false);
    }
  };

  const demoAccounts = [
    { label: 'Admin', email: 'admin@academic.com', password: 'admin123', icon: '👑', color: '#ff6b35' },
    { label: 'Faculty', email: 'faculty@academic.com', password: 'faculty123', icon: '📚', color: '#00c2ff' },
    { label: 'Student', email: 'student@academic.com', password: 'student123', icon: '🎓', color: '#00c896' },
  ];

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">🎓</div>
        <h2 className="text-center mb-1" style={{ fontFamily: 'Space Grotesk', fontWeight: 700 }}>
          AcadCluster AI
        </h2>
        <p className="text-center text-muted mb-4" style={{ fontSize: '0.875rem' }}>
          Academic Performance Clustering System
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: '#f8faff', border: '1.5px solid #e8ecf4', borderRight: 'none' }}>
                <i className="bi bi-envelope text-muted"></i>
              </span>
              <input
                type="email"
                className="form-control"
                style={{ borderLeft: 'none' }}
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: '#f8faff', border: '1.5px solid #e8ecf4', borderRight: 'none' }}>
                <i className="bi bi-lock text-muted"></i>
              </span>
              <input
                type="password"
                className="form-control"
                style={{ borderLeft: 'none' }}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 mb-3" disabled={loading}>
            {loading ? (
              <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</>
            ) : (
              <><i className="bi bi-box-arrow-in-right me-2"></i>Sign In</>
            )}
          </button>
        </form>

        <div className="text-center mb-3">
          <small className="text-muted">Quick access (demo)</small>
        </div>

        <div className="d-flex gap-2 mb-3">
          {demoAccounts.map(({ label, email, password, icon, color }) => (
            <button
              key={label}
              type="button"
              className="btn flex-1"
              style={{
                flex: 1,
                background: `${color}15`,
                color: color,
                border: `1.5px solid ${color}30`,
                borderRadius: 10,
                fontSize: '0.8rem',
                fontWeight: 600,
                padding: '0.4rem'
              }}
              onClick={() => setFormData({ email, password })}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary w-100"
          style={{ fontSize: '0.8rem', borderRadius: 10 }}
          onClick={seedAdmin}
          disabled={seeding}
        >
          {seeding ? 'Creating...' : '⚡ Initialize Demo Data'}
        </button>
      </div>
    </div>
  );
};

export default Login;
