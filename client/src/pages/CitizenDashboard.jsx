import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  MapPin, 
  Camera, 
  Layers, 
  FileText, 
  CheckCircle, 
  Clock, 
  Filter, 
  User, 
  Navigation,
  Image as ImageIcon 
} from 'lucide-react';

function CitizenDashboard({ user }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all'); // 'all' or 'my'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'pending', 'resolved'
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Garbage Accumulation');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Stats State
  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0 });

  const token = localStorage.getItem('lira_token');

  const fetchIssues = async () => {
    try {
      let url = 'http://localhost:5000/api/issues';
      if (filterType === 'my') {
        url += '?myIssues=true';
      }
      
      const response = await fetch(url, {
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
  }, [filterType]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude.toFixed(6));
          setLongitude(position.coords.longitude.toFixed(6));
        },
        (error) => {
          // Simulation fallback for browser security blocks
          setLatitude((12.9716 + (Math.random() - 0.5) * 0.05).toFixed(6));
          setLongitude((77.5946 + (Math.random() - 0.5) * 0.05).toFixed(6));
        }
      );
    } else {
      // Simulation fallback
      setLatitude('12.971598');
      setLongitude('77.594563');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!photo) {
      return setFormError('Please upload a photo of the issue');
    }

    setSubmitting(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('location', location);
    if (latitude) formData.append('latitude', latitude);
    if (longitude) formData.append('longitude', longitude);
    formData.append('photo', photo);

    try {
      const response = await fetch('http://localhost:5000/api/issues', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        setFormSuccess('Issue successfully reported to municipal authorities!');
        // Reset Form
        setTitle('');
        setDescription('');
        setCategory('Garbage Accumulation');
        setLocation('');
        setLatitude('');
        setLongitude('');
        setPhoto(null);
        setPhotoPreview(null);
        
        // Refresh feed
        fetchIssues();
      } else {
        setFormError(data.message || 'Failed to submit issue.');
      }
    } catch (err) {
      setFormError('Connection error. Could not upload the report.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredIssues = issues.filter(issue => {
    if (statusFilter === 'all') return true;
    return issue.status === statusFilter;
  });

  return (
    <div className="container animate-fade-in">
      {/* Header Dashboard Stats */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '0.25rem' }}>Citizen Portal</h1>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Report and track community issues in real time.</p>
      </div>

      <div className="stats-grid">
        <div className="glass-panel stat-card">
          <div className="stat-icon stat-icon-primary">
            <Layers size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Local Reports</div>
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-icon stat-icon-warning">
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Awaiting Resolution</div>
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-icon stat-icon-success">
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.resolved}</div>
            <div className="stat-label">Issues Resolved</div>
          </div>
        </div>
      </div>

      <div className="grid-dashboard">
        {/* Left Side: Report Form */}
        <div>
          <div className="glass-panel" style={{ padding: '1.75rem', position: 'sticky', top: '7.5rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <PlusCircle size={20} color="var(--primary)" />
              <span>Report a New Issue</span>
            </h3>

            {formError && (
              <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#fca5a5',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                marginBottom: '1rem'
              }}>
                {formError}
              </div>
            )}

            {formSuccess && (
              <div style={{
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: '#a7f3d0',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                marginBottom: '1rem'
              }}>
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="title">Issue Title</label>
                <input
                  id="title"
                  type="text"
                  className="form-input"
                  placeholder="E.g., Large pothole in middle of street"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="category">Category</label>
                <select
                  id="category"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Garbage Accumulation">Garbage Accumulation</option>
                  <option value="Potholes">Potholes</option>
                  <option value="Overflowing Drains">Overflowing Drains</option>
                  <option value="Streetlight Issue">Streetlight Issue</option>
                  <option value="Water Leakage">Water Leakage</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="location">Address / Landmarks</label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '1rem' }} />
                  <input
                    id="location"
                    type="text"
                    className="form-input"
                    placeholder="E.g., Near City Mall, Outer Ring Road"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    style={{ paddingLeft: '2.5rem' }}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Coordinates (Optional)</label>
                  <button
                    type="button"
                    onClick={detectLocation}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--primary)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}
                  >
                    <Navigation size={12} />
                    <span>Get GPS Location</span>
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Latitude"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Longitude"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Upload Photo of Issue</label>
                <div style={{
                  border: '2px dashed var(--card-border)',
                  borderRadius: '10px',
                  padding: '1.5rem',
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
                  />
                  {photoPreview ? (
                    <div style={{ position: 'relative' }}>
                      <img 
                        src={photoPreview} 
                        alt="Preview" 
                        style={{ width: '100%', maxHeight: '160px', objectFit: 'cover', borderRadius: '8px' }} 
                      />
                      <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--primary)' }}>
                        Click or drag to change image
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                      <Camera size={28} color="var(--text-secondary)" />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Click to upload file</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PNG, JPG or JPEG up to 5MB</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="description">Problem Description</label>
                <textarea
                  id="description"
                  className="form-input"
                  rows="3"
                  placeholder="Provide details about the issue..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Submitting Report...' : 'Report Issue'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Feed List */}
        <div>
          {/* Feed Filter Panel */}
          <div className="glass-panel" style={{
            padding: '1rem 1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                onClick={() => setFilterType('all')} 
                className={`btn ${filterType === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ width: 'auto', padding: '0.4rem 1rem', fontSize: '0.85rem' }}
              >
                All Reports
              </button>
              <button 
                onClick={() => setFilterType('my')} 
                className={`btn ${filterType === 'my' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ width: 'auto', padding: '0.4rem 1rem', fontSize: '0.85rem' }}
              >
                My Reports
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={16} color="var(--text-muted)" />
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: 'auto', padding: '0.35rem 2rem 0.35rem 0.75rem', fontSize: '0.85rem' }}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Awaiting Resolution</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          {/* Feed Items */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--primary)' }}>
              <h3>Loading community issues...</h3>
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
              <ImageIcon size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
              <h3>No issues reported yet</h3>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>
                {filterType === 'my' 
                  ? "You haven't submitted any reports under this status filter." 
                  : 'Be the first to submit a report in your neighborhood!'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {filteredIssues.map((issue) => (
                <div key={issue._id} className="glass-panel animate-fade-in" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div>
                      <span className={`badge ${issue.status === 'resolved' ? 'badge-resolved' : 'badge-pending'}`} style={{ marginBottom: '0.5rem' }}>
                        {issue.status}
                      </span>
                      <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{issue.title}</h3>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Category: <strong style={{ color: 'var(--text-primary)' }}>{issue.category}</strong>
                      </span>
                    </div>

                    <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'flex-end', color: 'var(--text-secondary)' }}>
                        <User size={12} />
                        <span>{issue.reporter?.name || 'Citizen'}</span>
                      </div>
                      <div>{new Date(issue.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                    </div>
                  </div>

                  <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                    {issue.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={14} color="var(--primary)" />
                      <span>{issue.location}</span>
                    </div>
                    {issue.latitude && issue.longitude && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary)' }}>
                        <Navigation size={12} />
                        <span>GPS: {issue.latitude}, {issue.longitude}</span>
                      </div>
                    )}
                  </div>

                  {/* Image Presentation */}
                  {issue.status === 'resolved' ? (
                    <div style={{ marginTop: '1rem' }}>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr',
                        gap: '1rem',
                        background: 'rgba(255, 255, 255, 0.02)',
                        padding: '1.25rem',
                        borderRadius: '12px',
                        border: '1px solid var(--card-border)'
                      }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--danger)', marginBottom: '0.4rem' }}>
                              Original Problem Photo
                            </div>
                            <img 
                              src={`http://localhost:5000${issue.photoUrl}`} 
                              alt="Problem" 
                              style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }} 
                            />
                          </div>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--success)', marginBottom: '0.4rem' }}>
                              <CheckCircle size={12} />
                              <span>Resolution Proof</span>
                            </div>
                            <img 
                              src={`http://localhost:5000${issue.resolvedPhotoUrl}`} 
                              alt="Resolved" 
                              style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }} 
                            />
                          </div>
                        </div>

                        <div style={{
                          borderLeft: '3px solid var(--success)',
                          paddingLeft: '0.75rem',
                          marginTop: '0.5rem'
                        }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                            Municipal Resolution Notes
                          </div>
                          <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                            {issue.resolutionNotes}
                          </p>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Resolved on {new Date(issue.resolvedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ borderRadius: '10px', overflow: 'hidden', maxHeight: '320px', border: '1px solid var(--card-border)' }}>
                      <img 
                        src={`http://localhost:5000${issue.photoUrl}`} 
                        alt={issue.title} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover', maxHeight: '320px' }} 
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CitizenDashboard;
