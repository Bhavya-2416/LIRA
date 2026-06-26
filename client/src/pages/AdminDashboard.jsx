import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  MapPin, 
  User, 
  Camera, 
  FileText, 
  Navigation,
  ExternalLink,
  MessageSquare,
  Sparkles,
  X 
} from 'lucide-react';

function AdminDashboard({ user }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('reported'); // 'reported' (pending) or 'resolved'
  
  // Resolution Modal State
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolvedPhoto, setResolvedPhoto] = useState(null);
  const [resolvedPhotoPreview, setResolvedPhotoPreview] = useState(null);
  const [modalError, setModalError] = useState('');
  const [resolving, setResolving] = useState(false);

  // Statistics
  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0 });

  const token = localStorage.getItem('lira_token');

  const fetchIssues = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/issues', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setIssues(data.data);
        calculateStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching issues:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (issuesList) => {
    const total = issuesList.length;
    const pending = issuesList.filter(i => i.status === 'pending').length;
    const resolved = issuesList.filter(i => i.status === 'resolved').length;
    setStats({ total, pending, resolved });
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResolvedPhoto(file);
      setResolvedPhotoPreview(URL.createObjectURL(file));
    }
  };

  const openResolutionModal = (issue) => {
    setSelectedIssue(issue);
    setResolutionNotes('');
    setResolvedPhoto(null);
    setResolvedPhotoPreview(null);
    setModalError('');
  };

  const closeResolutionModal = () => {
    setSelectedIssue(null);
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!resolvedPhoto) {
      return setModalError('Please upload a resolution proof photo');
    }

    if (!resolutionNotes.trim()) {
      return setModalError('Please add resolution notes');
    }

    setResolving(true);
    const formData = new FormData();
    formData.append('resolutionNotes', resolutionNotes);
    formData.append('resolvedPhoto', resolvedPhoto);

    try {
      const response = await fetch(`http://localhost:5000/api/issues/${selectedIssue._id}/resolve`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        // Success
        closeResolutionModal();
        fetchIssues(); // Refresh list & stats
      } else {
        setModalError(data.message || 'Failed to submit resolution.');
      }
    } catch (err) {
      setModalError('Connection error. Could not upload resolution.');
    } finally {
      setResolving(false);
    }
  };

  // Filter issues based on active tab
  const displayedIssues = issues.filter(issue => {
    if (activeTab === 'reported') return issue.status === 'pending';
    if (activeTab === 'resolved') return issue.status === 'resolved';
    return true;
  });

  return (
    <div className="container animate-fade-in">
      {/* Header Admin Dashboard */}
      <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>Admin Control Panel</span>
            <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '4px', verticalAlign: 'middle', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
              System Admin
            </span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Review community reports, verify issues, and upload proof of resolutions.</p>
        </div>
      </div>

      {/* Stats Dashboard */}
      <div className="stats-grid">
        <div className="glass-panel stat-card">
          <div className="stat-icon stat-icon-primary">
            <AlertCircle size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Incoming Reports</div>
          </div>
        </div>
        <div className="glass-panel stat-card" style={{ cursor: 'pointer', border: activeTab === 'reported' ? '1px solid var(--warning)' : '' }} onClick={() => setActiveTab('reported')}>
          <div className="stat-icon stat-icon-warning">
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.pending}</div>
            <div className="stat-label">Reported Issues (Pending)</div>
          </div>
        </div>
        <div className="glass-panel stat-card" style={{ cursor: 'pointer', border: activeTab === 'resolved' ? '1px solid var(--success)' : '' }} onClick={() => setActiveTab('resolved')}>
          <div className="stat-icon stat-icon-success">
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.resolved}</div>
            <div className="stat-label">Resolved Issues (Fixed)</div>
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--card-border)',
        marginBottom: '2rem',
        gap: '2rem'
      }}>
        <button
          onClick={() => setActiveTab('reported')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'reported' ? '3px solid var(--warning)' : '3px solid transparent',
            color: activeTab === 'reported' ? '#fff' : 'var(--text-secondary)',
            fontSize: '1.05rem',
            fontWeight: 700,
            padding: '0.75rem 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.15s ease'
          }}
        >
          <Clock size={18} color={activeTab === 'reported' ? 'var(--warning)' : 'var(--text-secondary)'} />
          <span>Reported Issues</span>
          <span style={{ fontSize: '0.75rem', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '0.1rem 0.4rem', borderRadius: '10px' }}>
            {stats.pending}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('resolved')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'resolved' ? '3px solid var(--success)' : '3px solid transparent',
            color: activeTab === 'resolved' ? '#fff' : 'var(--text-secondary)',
            fontSize: '1.05rem',
            fontWeight: 700,
            padding: '0.75rem 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.15s ease'
          }}
        >
          <CheckCircle size={18} color={activeTab === 'resolved' ? 'var(--success)' : 'var(--text-secondary)'} />
          <span>Resolved Issues</span>
          <span style={{ fontSize: '0.75rem', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '0.1rem 0.4rem', borderRadius: '10px' }}>
            {stats.resolved}
          </span>
        </button>
      </div>

      {/* Admin Feed */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--primary)' }}>
          <h3>Fetching database records...</h3>
        </div>
      ) : displayedIssues.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--text-secondary)' }}>
          <CheckCircle size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>All clear!</h3>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>
            {activeTab === 'reported' 
              ? 'No pending community reports. All reported issues have been solved!' 
              : 'No resolved issues stored in logs yet.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {displayedIssues.map((issue) => (
            <div key={issue._id} className="glass-panel animate-fade-in" style={{ padding: '1.5rem', borderLeft: issue.status === 'resolved' ? '4px solid var(--success)' : '4px solid var(--warning)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', mdDirection: 'row', gap: '1.5rem' }}>
                  
                  {/* Left Side (Text content) */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                      <div>
                        <span className={`badge ${issue.status === 'resolved' ? 'badge-resolved' : 'badge-pending'}`} style={{ marginBottom: '0.5rem' }}>
                          {issue.status}
                        </span>
                        <h3 style={{ margin: 0, fontSize: '1.35rem' }}>{issue.title}</h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          Category: <strong style={{ color: 'var(--text-primary)' }}>{issue.category}</strong>
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)' }}>
                          <User size={12} />
                          <span>Reporter: {issue.reporter?.name || 'Citizen'}</span>
                        </div>
                        <div>({issue.reporter?.email || 'N/A'})</div>
                        <div style={{ marginTop: '0.2rem' }}>
                          Reported: {new Date(issue.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                      {issue.description}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <MapPin size={14} color="var(--primary)" />
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{issue.location}</span>
                      </div>
                      {issue.latitude && issue.longitude && (
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${issue.latitude},${issue.longitude}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary)', fontWeight: 600 }}
                        >
                          <Navigation size={12} />
                          <span>GPS: {issue.latitude}, {issue.longitude}</span>
                          <ExternalLink size={10} />
                        </a>
                      )}
                    </div>

                    {/* Action buttons or resolution notes */}
                    {issue.status === 'pending' ? (
                      <button
                        onClick={() => openResolutionModal(issue)}
                        className="btn btn-success"
                        style={{ width: 'auto', display: 'inline-flex', alignSelf: 'flex-start', padding: '0.6rem 1.5rem' }}
                      >
                        <CheckCircle size={16} />
                        <span>Update Status to Resolved</span>
                      </button>
                    ) : (
                      <div style={{
                        background: 'rgba(16, 185, 129, 0.05)',
                        borderLeft: '3px solid var(--success)',
                        padding: '1rem',
                        borderRadius: '0 8px 8px 0',
                        marginTop: '1rem'
                      }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                          Municipal Resolution Details
                        </div>
                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                          <strong>Notes:</strong> {issue.resolutionNotes}
                        </p>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Resolved on {new Date(issue.resolvedAt).toLocaleDateString()} at {new Date(issue.resolvedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Side (Photos) */}
                  <div style={{ minWidth: '260px', maxWidth: '320px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {issue.status === 'pending' ? (
                      <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                          Citizen Uploaded Photo
                        </div>
                        <img 
                          src={`http://localhost:5000${issue.photoUrl}`} 
                          alt="Issue" 
                          style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--card-border)' }} 
                        />
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--danger)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                            Reported Pothole/Issue
                          </div>
                          <img 
                            src={`http://localhost:5000${issue.photoUrl}`} 
                            alt="Original" 
                            style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }} 
                          />
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                            Fixed Proof Photo
                          </div>
                          <img 
                            src={`http://localhost:5000${issue.resolvedPhotoUrl}`} 
                            alt="Resolution Proof" 
                            style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.3)' }} 
                          />
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RESOLUTION MODAL OVERLAY */}
      {selectedIssue && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(7, 10, 18, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="glass-panel animate-fade-in" style={{
            width: '100%',
            maxWidth: '520px',
            padding: '2rem',
            position: 'relative',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)'
          }}>
            <button
              onClick={closeResolutionModal}
              style={{
                position: 'absolute',
                right: '1.5rem',
                top: '1.5rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-secondary)'
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={20} color="var(--success)" />
              <span>Resolve Community Issue</span>
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Upload resolution proof for: <strong>{selectedIssue.title}</strong>
            </p>

            {modalError && (
              <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#fca5a5',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                marginBottom: '1rem'
              }}>
                {modalError}
              </div>
            )}

            <form onSubmit={handleResolveSubmit}>
              <div className="form-group">
                <label className="form-label">Proof of Work Photo</label>
                <div style={{
                  border: '2px dashed var(--card-border)',
                  borderRadius: '10px',
                  padding: '1.25rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                  background: 'rgba(15, 23, 42, 0.3)'
                }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer'
                    }}
                    required
                  />
                  {resolvedPhotoPreview ? (
                    <div style={{ position: 'relative' }}>
                      <img 
                        src={resolvedPhotoPreview} 
                        alt="Resolution Preview" 
                        style={{ width: '100%', maxHeight: '140px', objectFit: 'cover', borderRadius: '8px' }} 
                      />
                      <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--success)' }}>
                        Click to change image
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                      <Camera size={24} color="var(--success)" />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Upload resolution photo</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Show the cleaned/repaired state</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="resolutionNotes">Resolution Update / Message to Citizens</label>
                <textarea
                  id="resolutionNotes"
                  className="form-input"
                  rows="4"
                  placeholder="E.g., The garbage was successfully cleared by the sanitation team this morning and the area was disinfected."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={closeResolutionModal}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={resolving}
                >
                  {resolving ? 'Submitting...' : 'Submit Resolution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
