import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';

const KMeansPanel = ({ onComplete }) => {
  const [analysis, setAnalysis] = useState(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [department, setDepartment] = useState('');
  const [term, setTerm] = useState('');

  const departments = ['', 'Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Information Technology', 'Mathematics', 'Physics'];
  const terms = ['', 'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'];

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const fetchAnalysis = async () => {
    try {
      const res = await api.get('/records/kmeans-analysis');
      setAnalysis(res.data.analysis);
    } catch (err) {
      console.error(err);
    }
  };

  const runKMeans = async () => {
    setRunning(true);
    setResult(null);
    try {
      const payload = {};
      if (department) payload.department = department;
      if (term) payload.term = term;

      const res = await api.post('/records/run-kmeans', payload);
      setResult(res.data.results);
      toast.success(`✅ K-Means completed! ${res.data.results.totalRecords} records clustered in ${res.data.results.iterations} iterations.`);
      fetchAnalysis();
      if (onComplete) onComplete();
    } catch (err) {
      toast.error(err.response?.data?.message || 'K-Means failed');
    } finally {
      setRunning(false);
    }
  };

  const clusterColors = { A: '#00c896', B: '#cc8800', C: '#ff4757' };
  const clusterBg = { A: 'rgba(0,200,150,0.1)', B: 'rgba(255,184,0,0.1)', C: 'rgba(255,71,87,0.1)' };

  return (
    <div className="form-card mb-4" style={{ border: '2px solid rgba(26,31,113,0.15)', background: 'linear-gradient(135deg, #f8faff, #fff)' }}>
      {/* Header */}
      <div className="d-flex align-items-center gap-3 mb-4">
        <div style={{
          width: 52, height: 52, borderRadius: 14,
          background: 'linear-gradient(135deg, #1a1f71, #2d35a8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.4rem', color: '#fff', flexShrink: 0
        }}>
          🔬
        </div>
        <div>
          <h5 style={{ fontFamily: 'Space Grotesk', fontWeight: 700, margin: 0, color: '#1a1f71' }}>
            K-Means Clustering Engine
          </h5>
          <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>
            Run K-Means algorithm (k=3) to dynamically cluster students based on CGPA, Attendance, Internal Marks & Backlogs
          </p>
        </div>
      </div>

      {/* How it works */}
      <div className="mb-4 p-3" style={{ background: 'rgba(26,31,113,0.04)', borderRadius: 12, border: '1px solid rgba(26,31,113,0.1)' }}>
        <div className="fw-bold mb-2" style={{ fontSize: '0.85rem', color: '#1a1f71' }}>
          <i className="bi bi-info-circle me-2"></i>How K-Means Works
        </div>
        <div className="row g-2" style={{ fontSize: '0.8rem', color: '#4b5563' }}>
          {[
            { step: '1', text: 'Normalizes CGPA, Attendance, Internal Marks, Backlogs to 0–1 scale' },
            { step: '2', text: 'Initializes 3 centroids spread across performance range (high/mid/low)' },
            { step: '3', text: 'Iteratively assigns each student to nearest centroid using Euclidean distance' },
            { step: '4', text: 'Recalculates centroids until convergence, then maps to A/B/C labels' },
          ].map(({ step, text }) => (
            <div key={step} className="col-md-6 d-flex gap-2 align-items-start">
              <span style={{
                width: 20, height: 20, borderRadius: '50%', background: '#1a1f71',
                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.7rem', fontWeight: 700, flexShrink: 0, marginTop: 1
              }}>{step}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter options */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <label className="form-label" style={{ fontSize: '0.8rem' }}>Filter by Department (optional)</label>
          <select className="form-select form-select-sm" value={department} onChange={e => setDepartment(e.target.value)}>
            {departments.map(d => <option key={d} value={d}>{d || 'All Departments'}</option>)}
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label" style={{ fontSize: '0.8rem' }}>Filter by Term (optional)</label>
          <select className="form-select form-select-sm" value={term} onChange={e => setTerm(e.target.value)}>
            {terms.map(t => <option key={t} value={t}>{t || 'All Terms'}</option>)}
          </select>
        </div>
        <div className="col-md-4 d-flex align-items-end">
          <button
            className="btn btn-primary w-100"
            onClick={runKMeans}
            disabled={running}
            style={{ background: 'linear-gradient(135deg, #1a1f71, #2d35a8)', border: 'none' }}
          >
            {running ? (
              <><span className="spinner-border spinner-border-sm me-2"></span>Running K-Means...</>
            ) : (
              <><i className="bi bi-cpu me-2"></i>Run K-Means Clustering</>
            )}
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="mb-4 p-3" style={{ background: 'rgba(0,200,150,0.08)', borderRadius: 12, border: '1px solid rgba(0,200,150,0.3)' }}>
          <div className="fw-bold mb-3" style={{ color: '#00a878' }}>
            <i className="bi bi-check-circle-fill me-2"></i>
            K-Means Completed — {result.totalRecords} records processed in {result.iterations} iterations
          </div>
          <div className="row g-3">
            {Object.entries(result.clusters).map(([key, val]) => (
              <div key={key} className="col-4">
                <div className="text-center p-2" style={{ background: clusterBg[key], borderRadius: 10 }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: clusterColors[key], fontFamily: 'Space Grotesk' }}>
                    {val.count}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: clusterColors[key], fontWeight: 600 }}>
                    Cluster {key}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>{val.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Analysis */}
      {analysis && (
        <div>
          <div className="fw-bold mb-3" style={{ fontSize: '0.9rem', fontFamily: 'Space Grotesk' }}>
            <i className="bi bi-bar-chart-line me-2 text-primary"></i>Current Cluster Analysis
          </div>
          <div className="table-responsive">
            <table className="table table-sm mb-0" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: '#f8faff' }}>
                  <th style={{ border: 'none', padding: '0.5rem 0.75rem', color: '#6b7280', fontWeight: 600 }}>Cluster</th>
                  <th style={{ border: 'none', padding: '0.5rem 0.75rem', color: '#6b7280', fontWeight: 600 }}>Students</th>
                  <th style={{ border: 'none', padding: '0.5rem 0.75rem', color: '#6b7280', fontWeight: 600 }}>Avg CGPA</th>
                  <th style={{ border: 'none', padding: '0.5rem 0.75rem', color: '#6b7280', fontWeight: 600 }}>Avg Attendance</th>
                  <th style={{ border: 'none', padding: '0.5rem 0.75rem', color: '#6b7280', fontWeight: 600 }}>Avg Internal</th>
                  <th style={{ border: 'none', padding: '0.5rem 0.75rem', color: '#6b7280', fontWeight: 600 }}>Avg Backlogs</th>
                </tr>
              </thead>
              <tbody>
                {analysis.clusterStats?.map(stat => (
                  <tr key={stat._id}>
                    <td style={{ padding: '0.5rem 0.75rem', borderColor: '#e8ecf4' }}>
                      <span className={`cluster-badge cluster-${stat._id}`}>
                        {stat._id} — {stat._id === 'A' ? 'High' : stat._id === 'B' ? 'Medium' : 'Low'} Performer
                      </span>
                    </td>
                    <td style={{ padding: '0.5rem 0.75rem', borderColor: '#e8ecf4', fontWeight: 700, color: clusterColors[stat._id] }}>
                      {stat.count}
                    </td>
                    <td style={{ padding: '0.5rem 0.75rem', borderColor: '#e8ecf4' }}>{stat.avgCgpa?.toFixed(2)}</td>
                    <td style={{ padding: '0.5rem 0.75rem', borderColor: '#e8ecf4' }}>{stat.avgAttendance?.toFixed(1)}%</td>
                    <td style={{ padding: '0.5rem 0.75rem', borderColor: '#e8ecf4' }}>{stat.avgInternal?.toFixed(1)}</td>
                    <td style={{ padding: '0.5rem 0.75rem', borderColor: '#e8ecf4' }}>{stat.avgBacklogs?.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <small className="text-muted mt-2 d-block" style={{ fontSize: '0.75rem' }}>
            <i className="bi bi-clock me-1"></i>
            Total: {analysis.totalRecords} records |
            Methods: {analysis.clusteringMethod?.map(m => `${m._id} (${m.count})`).join(', ')}
          </small>
        </div>
      )}
    </div>
  );
};

export default KMeansPanel;
