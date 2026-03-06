import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [latestRecord, setLatestRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/records/my-records');
        if (res.data.records.length > 0) setLatestRecord(res.data.records[0]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
      <div className="spinner-border text-primary"></div>
    </div>
  );

  const clusterConfig = {
    A: { color: '#00c896', bg: 'rgba(0,200,150,0.1)', label: 'High Performer', icon: '🏆', msg: 'You\'re excelling academically! Keep up the outstanding work.' },
    B: { color: '#cc8800', bg: 'rgba(255,184,0,0.1)', label: 'Medium Performer', icon: '📈', msg: 'Good progress! Focus on improving CGPA and clearing backlogs to reach Cluster A.' },
    C: { color: '#ff4757', bg: 'rgba(255,71,87,0.1)', label: 'Low Performer', icon: '💪', msg: 'Don\'t give up! Use the suggestions and AI chatbot to plan your improvement.' },
  };

  const cc = latestRecord ? clusterConfig[latestRecord.cluster] : null;

  return (
    <div className="container page-container">
      <div className="page-header">
        <h1 className="page-title">My Dashboard</h1>
        <p className="page-subtitle">Welcome, {user?.name} — here's your academic overview</p>
      </div>

      {!latestRecord ? (
        <div className="form-card text-center py-5">
          <i className="bi bi-clipboard-data fs-1 text-muted d-block mb-3"></i>
          <h5>No Academic Records Yet</h5>
          <p className="text-muted">Your faculty hasn't added your academic records yet. Please check back later.</p>
        </div>
      ) : (
        <>
          {/* Cluster Banner */}
          <div className="mb-4" style={{
            background: cc.bg,
            border: `2px solid ${cc.color}30`,
            borderRadius: 20,
            padding: '1.5rem 2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.5rem',
            flexWrap: 'wrap'
          }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: cc.color, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', flexShrink: 0
            }}>
              {cc.icon}
            </div>
            <div className="flex-grow-1">
              <div style={{ fontSize: '0.8rem', color: cc.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Performance Cluster
              </div>
              <div style={{ fontSize: '1.5rem', fontFamily: 'Space Grotesk', fontWeight: 700, color: cc.color }}>
                Cluster {latestRecord.cluster} — {cc.label}
              </div>
              <div style={{ color: '#4b5563', fontSize: '0.9rem', marginTop: 4 }}>{cc.msg}</div>
            </div>
            <div className="d-flex gap-2">
              <Link to="/student/suggestions" className="btn btn-sm" style={{
                background: cc.color, color: '#fff', borderRadius: 10, border: 'none'
              }}>
                <i className="bi bi-lightbulb me-1"></i> Suggestions
              </Link>
              <Link to="/student/chatbot" className="btn btn-sm" style={{
                background: '#1a1f71', color: '#fff', borderRadius: 10, border: 'none'
              }}>
                <i className="bi bi-robot me-1"></i> Ask AI
              </Link>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="row g-4 mb-4">
            {[
              {
                label: 'CGPA', value: latestRecord.cgpa, icon: 'graph-up',
                color: latestRecord.cgpa >= 8 ? '#00c896' : latestRecord.cgpa >= 6.5 ? '#cc8800' : '#ff4757',
                bg: latestRecord.cgpa >= 8 ? 'rgba(0,200,150,0.1)' : latestRecord.cgpa >= 6.5 ? 'rgba(255,184,0,0.1)' : 'rgba(255,71,87,0.1)',
                progress: (latestRecord.cgpa / 10) * 100, target: '/ 10.0'
              },
              {
                label: 'Attendance', value: `${latestRecord.attendance}%`, icon: 'calendar-check',
                color: latestRecord.attendance >= 75 ? '#00c896' : latestRecord.attendance >= 65 ? '#cc8800' : '#ff4757',
                bg: latestRecord.attendance >= 75 ? 'rgba(0,200,150,0.1)' : 'rgba(255,71,87,0.1)',
                progress: latestRecord.attendance, target: '/ 100%'
              },
              {
                label: 'Internal Marks', value: latestRecord.internalMarks, icon: 'pencil-square',
                color: latestRecord.internalMarks >= 70 ? '#00c896' : latestRecord.internalMarks >= 60 ? '#cc8800' : '#ff4757',
                bg: latestRecord.internalMarks >= 70 ? 'rgba(0,200,150,0.1)' : 'rgba(255,184,0,0.1)',
                progress: latestRecord.internalMarks, target: '/ 100'
              },
              {
                label: 'Backlogs', value: latestRecord.backlogs, icon: 'exclamation-circle',
                color: latestRecord.backlogs === 0 ? '#00c896' : '#ff4757',
                bg: latestRecord.backlogs === 0 ? 'rgba(0,200,150,0.1)' : 'rgba(255,71,87,0.1)',
                progress: latestRecord.backlogs === 0 ? 100 : Math.max(0, 100 - latestRecord.backlogs * 20),
                target: ' subjects'
              },
            ].map(({ label, value, icon, color, bg, progress, target }) => (
              <div key={label} className="col-6 col-md-3">
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: bg, color }}>
                    <i className={`bi bi-${icon}`}></i>
                  </div>
                  <div className="stat-value" style={{ color }}>{value}</div>
                  <div className="stat-label mb-2">{label}</div>
                  <div className="progress">
                    <div className="progress-bar" style={{ width: `${progress}%`, background: color }}></div>
                  </div>
                  <small className="text-muted" style={{ fontSize: '0.7rem' }}>{value}{target}</small>
                </div>
              </div>
            ))}
          </div>

          {/* Academic Summary */}
          <div className="row g-4">
            <div className="col-md-6">
              <div className="form-card h-100">
                <h6 className="mb-3" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
                  <i className="bi bi-file-earmark-text me-2 text-primary"></i>Academic Summary
                </h6>
                <table className="table table-sm mb-0" style={{ fontSize: '0.875rem' }}>
                  <tbody>
                    {[
                      ['Student ID', latestRecord.studentId],
                      ['Department', latestRecord.department],
                      ['Current Term', latestRecord.term],
                      ['Performance Cluster', `${latestRecord.cluster} – ${latestRecord.clusterLabel}`],
                      ['Last Updated', new Date(latestRecord.updatedAt).toLocaleDateString()],
                    ].map(([k, v]) => (
                      <tr key={k}>
                        <td className="text-muted fw-600" style={{ width: '45%', border: 'none' }}>{k}</td>
                        <td style={{ border: 'none', fontWeight: 500 }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-card h-100">
                <h6 className="mb-3" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
                  <i className="bi bi-lightbulb me-2 text-warning"></i>Quick Suggestions
                </h6>
                {latestRecord.suggestions?.slice(0, 3).map((s, i) => (
                  <div key={i} className="suggestion-card mb-2">{s}</div>
                ))}
                <Link to="/student/suggestions" className="btn btn-sm btn-outline-primary mt-2">
                  View All Suggestions →
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
