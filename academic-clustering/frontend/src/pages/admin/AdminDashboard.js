import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import api from '../../utils/api';
import KMeansPanel from '../../components/KMeansPanel';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const AdminDashboard = () => {
  const [userStats, setUserStats] = useState(null);
  const [recordStats, setRecordStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [uRes, rRes] = await Promise.all([
          api.get('/users/stats'),
          api.get('/records/stats')
        ]);
        setUserStats(uRes.data.stats);
        setRecordStats(rRes.data.stats);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
      <div className="spinner-border text-primary"></div>
    </div>
  );

  const clusterData = {
    labels: ['High Performer (A)', 'Medium Performer (B)', 'Low Performer (C)'],
    datasets: [{
      data: [recordStats?.clusters?.A || 0, recordStats?.clusters?.B || 0, recordStats?.clusters?.C || 0],
      backgroundColor: ['#00c896', '#ffb800', '#ff4757'],
      borderWidth: 0,
      hoverOffset: 8
    }]
  };

  const deptData = {
    labels: recordStats?.byDepartment?.map(d => d._id) || [],
    datasets: [{
      label: 'Students',
      data: recordStats?.byDepartment?.map(d => d.count) || [],
      backgroundColor: 'rgba(26, 31, 113, 0.8)',
      borderRadius: 8,
    }]
  };

  const statCards = [
    { label: 'Total Users', value: userStats?.total || 0, icon: 'people-fill', color: '#1a1f71', bg: 'rgba(26,31,113,0.1)' },
    { label: 'Students', value: userStats?.students || 0, icon: 'mortarboard-fill', color: '#00c896', bg: 'rgba(0,200,150,0.1)' },
    { label: 'Faculty', value: userStats?.faculty || 0, icon: 'person-workspace', color: '#00c2ff', bg: 'rgba(0,194,255,0.1)' },
    { label: 'Total Records', value: recordStats?.total || 0, icon: 'journal-text', color: '#ff6b35', bg: 'rgba(255,107,53,0.1)' },
  ];

  return (
    <div className="container page-container">
      <div className="page-header d-flex align-items-center justify-content-between">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">System overview and performance analytics</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/admin/users" className="btn btn-primary">
            <i className="bi bi-person-plus me-2"></i>Add User
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="row g-4 mb-4">
        {statCards.map(({ label, value, icon, color, bg }) => (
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

      {/* Averages */}
      <div className="row g-4 mb-4">
        {[
          { label: 'Avg CGPA', value: (recordStats?.averages?.avgCgpa || 0).toFixed(2), icon: 'graph-up', color: '#1a1f71' },
          { label: 'Avg Attendance', value: `${(recordStats?.averages?.avgAttendance || 0).toFixed(1)}%`, icon: 'calendar-check', color: '#00c896' },
          { label: 'Avg Internal', value: `${(recordStats?.averages?.avgInternal || 0).toFixed(1)}`, icon: 'pencil-square', color: '#00c2ff' },
          { label: 'Avg Backlogs', value: (recordStats?.averages?.avgBacklogs || 0).toFixed(1), icon: 'exclamation-circle', color: '#ff6b35' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="col-6 col-md-3">
            <div className="stat-card text-center">
              <i className={`bi bi-${icon} fs-3 mb-2`} style={{ color }}></i>
              <div className="stat-value" style={{ color, fontSize: '1.6rem' }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="row g-4">
        <div className="col-md-5">
          <div className="form-card">
            <h6 className="mb-3" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
              <i className="bi bi-pie-chart me-2 text-primary"></i>Cluster Distribution
            </h6>
            <div style={{ maxWidth: 280, margin: '0 auto' }}>
              <Doughnut data={clusterData} options={{ cutout: '65%', plugins: { legend: { position: 'bottom' } } }} />
            </div>
            <div className="d-flex justify-content-around mt-3">
              {[
                { label: 'A - High', val: recordStats?.clusters?.A || 0, color: '#00c896' },
                { label: 'B - Mid', val: recordStats?.clusters?.B || 0, color: '#ffb800' },
                { label: 'C - Low', val: recordStats?.clusters?.C || 0, color: '#ff4757' },
              ].map(({ label, val, color }) => (
                <div key={label} className="text-center">
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color }}>{val}</div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <div className="form-card h-100">
            <h6 className="mb-3" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
              <i className="bi bi-bar-chart me-2 text-primary"></i>Students by Department
            </h6>
            {deptData.labels.length > 0 ? (
              <Bar data={deptData} options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, grid: { color: '#f0f0f0' } }, x: { grid: { display: false } } }
              }} />
            ) : (
              <div className="text-center text-muted py-5">
                <i className="bi bi-bar-chart fs-1 d-block mb-2"></i>
                No department data yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="row g-3 mt-2">
        <div className="col-12">
          <div className="form-card">
            <h6 className="mb-3" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>Quick Actions</h6>
            <div className="d-flex gap-3 flex-wrap">
              <Link to="/admin/users" className="btn btn-outline-primary">
                <i className="bi bi-people me-2"></i>Manage Users
              </Link>
              <Link to="/faculty/records" className="btn btn-outline-primary">
                <i className="bi bi-journal-text me-2"></i>View All Records
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* K-Means Clustering Panel */}
      <div className="mt-4">
        <KMeansPanel />
      </div>
    </div>
  );
};

export default AdminDashboard;
