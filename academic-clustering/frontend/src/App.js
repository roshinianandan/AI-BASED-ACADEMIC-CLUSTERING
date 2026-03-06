import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LoadingSpinner from './components/LoadingSpinner';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import ManageRecords from './pages/faculty/ManageRecords';
import StudentDashboard from './pages/student/StudentDashboard';
import MyRecords from './pages/student/MyRecords';
import Suggestions from './pages/student/Suggestions';
import Chatbot from './pages/student/Chatbot';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return children;
};

const AppRoutes = () => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;

  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to={getDashboard(user.role)} />} />
        <Route path="/" element={user ? <Navigate to={getDashboard(user.role)} /> : <Navigate to="/login" />} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />
        <Route path="/admin/users" element={<PrivateRoute roles={['admin']}><ManageUsers /></PrivateRoute>} />

        {/* Faculty Routes */}
        <Route path="/faculty/dashboard" element={<PrivateRoute roles={['faculty', 'admin']}><FacultyDashboard /></PrivateRoute>} />
        <Route path="/faculty/records" element={<PrivateRoute roles={['faculty', 'admin']}><ManageRecords /></PrivateRoute>} />

        {/* Student Routes */}
        <Route path="/student/dashboard" element={<PrivateRoute roles={['student']}><StudentDashboard /></PrivateRoute>} />
        <Route path="/student/records" element={<PrivateRoute roles={['student']}><MyRecords /></PrivateRoute>} />
        <Route path="/student/suggestions" element={<PrivateRoute roles={['student']}><Suggestions /></PrivateRoute>} />
        <Route path="/student/chatbot" element={<PrivateRoute roles={['student']}><Chatbot /></PrivateRoute>} />

        <Route path="/unauthorized" element={
          <div className="container mt-5 text-center">
            <i className="bi bi-shield-x text-danger" style={{ fontSize: '4rem' }}></i>
            <h2 className="mt-3">Access Denied</h2>
            <p className="text-muted">You don't have permission to access this page.</p>
          </div>
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
};

const getDashboard = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'faculty') return '/faculty/dashboard';
  return '/student/dashboard';
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={3000} />
      </Router>
    </AuthProvider>
  );
}

export default App;
