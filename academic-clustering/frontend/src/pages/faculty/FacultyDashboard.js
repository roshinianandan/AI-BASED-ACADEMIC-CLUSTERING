import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import KMeansPanel from '../../components/KMeansPanel';

ChartJS.register(ArcElement, Tooltip, Legend);

const FacultyDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const [sRes, rRes] = await Promise.all([
        api.get('/records/stats'),
        api.get('/records?limit=5')
      ]);
      setStats(sRes.data.stats);
      setRecentRecords(rRes.data.records);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
      <div className="spinner-border text-primary"></div>
    </div>
  );

  const clusterData = {
    labels: ['High Performer (A)', 'Medium Performer (B)', 'Low Performer (C)'],
    datasets: [{
      data: [stats?.clusters?.A || 0, stats?.clusters?.B || 0, stats?.clusters?.C || 0],
      backgroundColor: ['#00c896', '#ffb800', '#ff4757'],
      borderWidth: 0
    }]
  };

  return (
    <div className="container page-container">
      <div className="page-header d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Faculty Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name} — manage student academic records</p>
        </div>
        <Link to="/faculty/records" className="btn btn-primary">
          <i className="bi bi-plus-circle me-2"></i>Add Record
        </Link>
      </div>

      {/* Stats */}
      <div className="row g-4 mb-4">
        {[
          { label: 'Total Records', value: stats?.total || 0, icon: 'journal-text', color: '#1a1f71', bg: 'rgba(26,31,113,0.1)' },
          { label: 'High Performers', value: stats?.clusters?.A || 0, icon: 'trophy', color: '#00c896', bg: 'rgba(0,200,150,0.1)' },
          { label: 'Medium Performers', value: stats?.clusters?.B || 0, icon: 'graph-up', color: '#ffb800', bg: 'rgba(255,184,0,0.1)' },
          { label: 'Low Performers', value: stats?.clusters?.C || 0, icon: 'exclamation-triangle', color: '#ff4757', bg: 'rgba(255,71,87,0.1)' },
        ].map(({ label, value, icon, color, bg }) => (
          <div key={label} className="col-6 col-md-3">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: bg, color }}>
                <i className={`bi bi-${icon}`}></i>
              </div>
              <div className="stat-value" style={{ color }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-md-4">
          <div className="form-card h-100">
            <h6 className="mb-3" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
              Cluster Distribution
            </h6>
            <Doughnut data={clusterData} options={{ cutout: '65%', plugins: { legend: { position: 'bottom' } } }} />
          </div>
        </div>
        <div className="col-md-8">
          <div className="form-card h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 style={{ fontFamily: 'Space Grotesk', fontWeight: 600, margin: 0 }}>Recent Records</h6>
              <Link to="/faculty/records" className="btn btn-sm btn-outline-primary">View All</Link>
            </div>
            {recentRecords.length === 0 ? (
              <div className="text-center text-muted py-4">
                <i className="bi bi-journal-text fs-2 d-block mb-2"></i>
                No records yet. Add the first student record!
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0" style={{ fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e8ecf4' }}>
                      <th className="fw-600 text-muted border-0 pb-2">Student</th>
                      <th className="fw-600 text-muted border-0 pb-2">CGPA</th>
                      <th className="fw-600 text-muted border-0 pb-2">Attendance</th>
                      <th className="fw-600 text-muted border-0 pb-2">Cluster</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRecords.map(r => (
                      <tr key={r._id}>
                        <td>
                          <div className="fw-600">{r.studentName}</div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>{r.studentId}</div>
                        </td>
                        <td><span className="fw-600">{r.cgpa}</span></td>
                        <td><span className="fw-600">{r.attendance}%</span></td>
                        <td>
                          <span className={`cluster-badge cluster-${r.cluster}`}>
                            {r.cluster} – {r.clusterLabel}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* K-Means Clustering */}
      <div className="mt-4">
        <KMeansPanel onComplete={fetchStats} />
      </div>
    </div>
  );
};

export default FacultyDashboard;