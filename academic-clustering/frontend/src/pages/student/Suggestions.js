import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';

const Suggestions = () => {
  const [latestRecord, setLatestRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/records/my-records')
      .then(res => {
        if (res.data.records.length > 0) setLatestRecord(res.data.records[0]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
      <div className="spinner-border text-primary"></div>
    </div>
  );

  if (!latestRecord) return (
    <div className="container page-container">
      <div className="form-card text-center py-5">
        <i className="bi bi-lightbulb fs-1 text-muted d-block mb-3"></i>
        <h5>No Suggestions Available</h5>
        <p className="text-muted">Your faculty hasn't uploaded your academic records yet.</p>
      </div>
    </div>
  );

  const clusterConfig = {
    A: { color: '#00c896', bg: 'rgba(0,200,150,0.08)', border: 'rgba(0,200,150,0.3)', label: 'High Performer', emoji: '🏆' },
    B: { color: '#cc8800', bg: 'rgba(255,184,0,0.08)', border: 'rgba(255,184,0,0.3)', label: 'Medium Performer', emoji: '📈' },
    C: { color: '#ff4757', bg: 'rgba(255,71,87,0.08)', border: 'rgba(255,71,87,0.3)', label: 'Low Performer', emoji: '💪' },
  };

  const cc = clusterConfig[latestRecord.cluster];

  const improvementPlan = {
    A: [
      { title: 'Pursue Research Opportunities', desc: 'Apply for research internships and projects to enhance your profile.', icon: 'microscope', color: '#1a1f71' },
      { title: 'Apply for Scholarships', desc: 'Your CGPA qualifies you for merit-based scholarships. Explore opportunities.', icon: 'award', color: '#00c896' },
      { title: 'Take Leadership Roles', desc: 'Lead academic clubs, technical events, or peer tutoring programs.', icon: 'star', color: '#ffb800' },
    ],
    B: [
      { title: 'Target CGPA 8+', desc: 'Focus on consistently scoring above 75% in all subjects this term.', icon: 'graph-up-arrow', color: '#1a1f71' },
      { title: 'Clear Pending Backlogs', desc: 'Dedicate 2-3 hours daily to backlog subjects before your next examination.', icon: 'check-circle', color: '#00c896' },
      { title: 'Improve Attendance', desc: 'Set a daily reminder and ensure you never miss classes without valid reason.', icon: 'calendar2-check', color: '#ff6b35' },
    ],
    C: [
      { title: 'Create a Study Plan', desc: 'Break your syllabus into weekly goals and track completion consistently.', icon: 'journal-bookmark', color: '#1a1f71' },
      { title: 'Seek Faculty Mentorship', desc: 'Visit faculty during office hours and request personalized guidance.', icon: 'person-raised-hand', color: '#00c2ff' },
      { title: 'Use AI Chatbot', desc: 'Ask specific questions to our AI tutor for study strategies and tips.', icon: 'robot', color: '#ff6b35' },
      { title: 'Form Study Groups', desc: 'Collaborate with high-performing peers to improve understanding.', icon: 'people', color: '#00c896' },
    ],
  };

  return (
    <div className="container page-container">
      <div className="page-header">
        <h1 className="page-title">Suggestions & Improvement Plan</h1>
        <p className="page-subtitle">Personalized recommendations based on your academic performance</p>
      </div>

      {/* Cluster Summary Card */}
      <div className="mb-4" style={{
        background: `linear-gradient(135deg, ${cc.color}15, ${cc.color}05)`,
        border: `2px solid ${cc.border}`,
        borderRadius: 20,
        padding: '1.5rem 2rem'
      }}>
        <div className="row align-items-center">
          <div className="col-md-8">
            <div style={{ fontSize: '0.8rem', color: cc.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
              Current Performance Status
            </div>
            <h3 style={{ color: cc.color, fontFamily: 'Space Grotesk', margin: '4px 0' }}>
              {cc.emoji} Cluster {latestRecord.cluster} — {cc.label}
            </h3>
            <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
              Based on: CGPA {latestRecord.cgpa} | Attendance {latestRecord.attendance}% |
              Internal {latestRecord.internalMarks} | Backlogs {latestRecord.backlogs}
            </p>
          </div>
          <div className="col-md-4 text-md-end mt-3 mt-md-0">
            <Link to="/student/chatbot" className="btn" style={{
              background: cc.color, color: '#fff', borderRadius: 12, border: 'none', fontWeight: 600
            }}>
              <i className="bi bi-robot me-2"></i>Ask AI for Help
            </Link>
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="row g-4">
        <div className="col-md-7">
          <div className="form-card h-100">
            <h6 className="mb-3" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
              <i className="bi bi-lightbulb-fill me-2 text-warning"></i>
              AI-Generated Suggestions
            </h6>
            {latestRecord.suggestions?.map((s, i) => (
              <div key={i} className="suggestion-card">
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="col-md-5">
          <div className="form-card h-100">
            <h6 className="mb-3" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
              <i className="bi bi-map me-2 text-primary"></i>
              Improvement Roadmap
            </h6>
            {improvementPlan[latestRecord.cluster]?.map((item, i) => (
              <div key={i} className="d-flex gap-3 mb-3 p-3" style={{
                background: '#f8faff', borderRadius: 12, border: '1px solid #e8ecf4'
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: `${item.color}15`, color: item.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.1rem', flexShrink: 0
                }}>
                  <i className={`bi bi-${item.icon}`}></i>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{item.title}</div>
                  <div style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.5 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Metrics breakdown */}
      <div className="form-card mt-4">
        <h6 className="mb-4" style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
          <i className="bi bi-bar-chart-line me-2 text-primary"></i>Performance Metrics
        </h6>
        <div className="row g-4">
          {[
            { label: 'CGPA', val: latestRecord.cgpa, max: 10, target: 8, unit: '' },
            { label: 'Attendance', val: latestRecord.attendance, max: 100, target: 75, unit: '%' },
            { label: 'Internal Marks', val: latestRecord.internalMarks, max: 100, target: 70, unit: '' },
          ].map(({ label, val, max, target, unit }) => {
            const pct = (val / max) * 100;
            const tPct = (target / max) * 100;
            const color = pct >= tPct ? '#00c896' : pct >= tPct * 0.8 ? '#cc8800' : '#ff4757';
            return (
              <div key={label} className="col-md-4">
                <div className="d-flex justify-content-between mb-1">
                  <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{label}</span>
                  <span style={{ color, fontWeight: 700 }}>{val}{unit} / {max}{unit}</span>
                </div>
                <div className="progress mb-1" style={{ height: 10 }}>
                  <div className="progress-bar" style={{ width: `${pct}%`, background: color }}></div>
                  <div style={{
                    position: 'absolute', left: `${tPct}%`,
                    width: 2, height: '100%', background: '#333', opacity: 0.5
                  }}></div>
                </div>
                <div className="d-flex justify-content-between">
                  <small className="text-muted">Current: {val}{unit}</small>
                  <small style={{ color: '#6b7280' }}>Target: {target}{unit}</small>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Suggestions;
