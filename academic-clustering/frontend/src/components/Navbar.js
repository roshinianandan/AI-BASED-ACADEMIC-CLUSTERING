import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleColor = { admin: '#ff6b35', faculty: '#00c2ff', student: '#00c896' };

  return (
    <nav className="navbar navbar-expand-lg app-navbar">
      <div className="container">
        <NavLink className="navbar-brand" to="/">
          <span className="brand-icon">🎓</span>
          <span>AcadCluster AI</span>
        </NavLink>

        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
          <i className="bi bi-list text-white fs-4"></i>
        </button>

        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav me-auto ms-3">
            {user?.role === 'admin' && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/admin/dashboard">
                    <i className="bi bi-speedometer2"></i> Dashboard
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/admin/users">
                    <i className="bi bi-people"></i> Users
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/faculty/records">
                    <i className="bi bi-journal-text"></i> Records
                  </NavLink>
                </li>
              </>
            )}
            {user?.role === 'faculty' && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/faculty/dashboard">
                    <i className="bi bi-speedometer2"></i> Dashboard
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/faculty/records">
                    <i className="bi bi-journal-text"></i> Records
                  </NavLink>
                </li>
              </>
            )}
            {user?.role === 'student' && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/student/dashboard">
                    <i className="bi bi-speedometer2"></i> Dashboard
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/student/records">
                    <i className="bi bi-file-earmark-text"></i> My Records
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/student/suggestions">
                    <i className="bi bi-lightbulb"></i> Suggestions
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/student/chatbot">
                    <i className="bi bi-robot"></i> AI Chat
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          <div className="d-flex align-items-center gap-3">
            <div className="user-badge">
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: roleColor[user?.role] || '#fff',
                display: 'inline-block'
              }}></span>
              <span>{user?.name?.split(' ')[0]}</span>
              <span style={{ opacity: 0.7, textTransform: 'capitalize' }}>({user?.role})</span>
            </div>
            <button
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', borderRadius: 8, border: 'none', fontSize: '0.8rem' }}
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-1"></i> Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
