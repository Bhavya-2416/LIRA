import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, LogOut, User, ShieldAlert } from 'lucide-react';

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="glass-panel" style={{
      margin: '1rem auto 0 auto',
      maxWidth: '1200px',
      width: 'calc(100% - 2.5rem)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 2rem',
      borderBottom: '1px solid var(--card-border)',
      position: 'sticky',
      top: '1rem',
      zIndex: 100,
      backdropFilter: 'blur(20px)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
        <div style={{ 
          background: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)', 
          width: '2.5rem', 
          height: '2.5rem', 
          borderRadius: '8px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          boxShadow: '0 4px 10px rgba(20, 184, 166, 0.3)'
        }}>
          <AlertCircle size={20} color="#0b0f19" />
        </div>
        <div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '0.05em', color: '#fff' }}>LIRA</span>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '-0.25rem' }}>Local Issue Reporter</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.4rem 0.8rem', borderRadius: '20px', border: '1px solid var(--card-border)' }}>
          {user.role === 'admin' ? (
            <ShieldAlert size={14} style={{ color: 'var(--warning)' }} />
          ) : (
            <User size={14} style={{ color: 'var(--primary)' }} />
          )}
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.name}</span>
          <span className={user.role === 'admin' ? 'badge badge-pending' : 'badge badge-resolved'} style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem', marginLeft: '0.25rem' }}>
            {user.role}
          </span>
        </div>
        
        <button 
          onClick={handleLogoutClick} 
          className="btn btn-secondary" 
          style={{ width: 'auto', padding: '0.4rem 0.8rem', display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.85rem' }}
        >
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
