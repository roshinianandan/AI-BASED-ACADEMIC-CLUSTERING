import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const MyRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/records/my-records')
      .then(res => setRecords(res.data.records))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const clusterColor = { A: '#00c896', B: '#cc8800', C: '#ff4757' };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
      <div className="spinner-border text-primary"></div>
    </div>
  );

  return (
    <div className="container page-container">
      <div className="page-header">
        <h1 className="page-title">My Academic Records</h1>
        <p className="page-subtitle">View your academic performance history across all terms</p>
      </div>

      {records.length === 0 ? (
        <div className="form-card text-center py-5">
          <i className="bi bi-file-earmark-x fs-1 text-muted d-block mb-3"></i>
          <h5>No Records Found</h5>
          <p className="text-muted">Your faculty hasn't uploaded your academic records yet.</p>
        </div>
      ) : (
        <div className="row g-4">
          {records.map(record => (
            <div key={record._id} className="col-md-6">
              <div className="stat-card" style={{ borderTop: `4px solid ${clusterColor[record.cluster]}` }}>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h6 style={{ fontFamily: 'Space Grotesk', fontWeight: 600, margin: 0 }}>{record.term}</h6>
                    <small className="text-muted">{record.department}</small>
                  </div>
                  <span className={`cluster-badge cluster-${record.cluster}`}>
                    {record.cluster} – {record.clusterLabel}
                  </span>
                </div>

                <div className="row g-3">
                  {[
                    { label: 'CGPA', val: record.cgpa, icon: 'graph-up', color: clusterColor[record.cluster] },
                    { label: 'Attendance', val: `${record.attendance}%`, icon: 'calendar-check', color: record.attendance >= 75 ? '#00c896' : '#ff4757' },
                    { label: 'Internal', val: record.internalMarks, icon: 'pencil', color: record.internalMarks >= 70 ? '#00c896' : '#cc8800' },
                    { label: 'Backlogs', val: record.backlogs, icon: 'exclamation', color: record.backlogs === 0 ? '#00c896' : '#ff4757' },
                  ].map(({ label, val, icon, color }) => (
                    <div key={label} className="col-6">
                      <div style={{ background: '#f8faff', borderRadius: 10, padding: '0.75rem', border: '1px solid #e8ecf4' }}>
                        <div style={{ color, fontSize: '1.25rem', fontWeight: 700, fontFamily: 'Space Grotesk' }}>{val}</div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          <i className={`bi bi-${icon} me-1`}></i>{label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {record.suggestions?.length > 0 && (
                  <div className="mt-3">
                    <small className="text-muted fw-600 d-block mb-2">Top Suggestion:</small>
                    <div className="suggestion-card" style={{ marginBottom: 0, fontSize: '0.8rem' }}>
                      {record.suggestions[0]}
                    </div>
                  </div>
                )}

                <div className="mt-3 pt-3" style={{ borderTop: '1px solid #e8ecf4' }}>
                  <small className="text-muted">
                    <i className="bi bi-clock me-1"></i>
                    Added {new Date(record.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRecords;
