import React, { useState, useEffect } from 'react';
import './index.css';

export default function AuthUI() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState(null);
  const [toast, setToast] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  useEffect(() => {
    // Check if user is already logged in via localStorage
    const savedUser = localStorage.getItem('userInfo');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const handleOpenAuth = (e) => setView(e.detail || 'login');
    window.addEventListener('open-auth', handleOpenAuth);
    
    window.showToast = (msg, type = 'success') => {
      setToast({ msg, type });
      setTimeout(() => setToast(null), 3000);
    };

    const handleGlobalClick = (e) => {
      const btn = e.target.closest('button');
      const link = e.target.closest('a');
      if (btn) {
        if (btn.className && typeof btn.className === 'string' && btn.className.includes('auth-')) return;
        if (btn.className && typeof btn.className === 'string' && btn.className.includes('profile-btn')) return;
        if (btn.type === 'submit') return; // let forms submit naturally
        
        if (btn.innerText.includes('Sign') || btn.innerText.includes('Login')) {
            setView('login');
        } else {
            window.showToast(`Action "${btn.innerText.trim() || 'Click'}" executed successfully!`);
        }
      }
      if (link) {
        const href = link.getAttribute('href');
        if (!href || href === '#' || href.startsWith('#')) {
          e.preventDefault();
          window.showToast(`Navigated to ${link.innerText.trim()} section`);
        }
      }
    };
    
    document.addEventListener('click', handleGlobalClick);
    return () => {
      window.removeEventListener('open-auth', handleOpenAuth);
      document.removeEventListener('click', handleGlobalClick);
    };
  }, []);

  const getBackendPort = () => {
    const frontPort = window.location.port;
    if (frontPort === '5173') return 5001;
    if (frontPort === '5174') return 5002;
    if (frontPort === '5175') return 5003;
    if (frontPort === '5176') return 5004;
    if (frontPort === '5177') return 5005;
    if (frontPort === '5178') return 5006;
    if (frontPort === '5179') return 5007;
    if (frontPort === '5180') return 5008;
    if (frontPort === '5181') return 5009;
    if (frontPort === '5182') return 5010;
    return 5000; // default
  };

  const API_URL = import.meta.env.VITE_API_URL || `http://localhost:${getBackendPort()}`;

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    
    const validateEmail = (emailStr) => {
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return regex.test(emailStr);
    };

    if (!validateEmail(email)) {
      window.showToast("Please enter a valid e-commerce account email.", "error");
      return;
    }

    setLoading(true);
    
    const backendPort = getBackendPort();

    const actualViewSubmit = !user && !view ? 'login' : view;

    if (actualViewSubmit === 'register' && !otpSent) {
      try {
        const response = await fetch(`${API_URL}/api/auth/send-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        
        const data = await response.json();
        if (response.ok) {
          window.showToast('OTP sent to your email!', 'success');
          setOtpSent(true);
        } else {
          window.showToast(data.message || 'Failed to send OTP', 'error');
        }
      } catch (error) {
        window.showToast('Network error: Is the backend running?', 'error');
      }
      setLoading(false);
      return;
    }

    const endpoint = actualViewSubmit === 'login' ? '/api/auth/login' : '/api/auth/register';
    const bodyPayload = actualViewSubmit === 'login' ? { email, password } : { name, email, password, otp };

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data);
        localStorage.setItem('userInfo', JSON.stringify(data));
        window.dispatchEvent(new Event('user-changed'));
        setView(null);
        window.showToast(`Successfully ${actualViewSubmit === 'login' ? 'logged in' : 'registered'}!`, 'success');
        // Reset form
        setPassword('');
        setOtp('');
        setOtpSent(false);
      } else {
        window.showToast(data.message || 'Authentication failed', 'error');
      }
    } catch (error) {
      window.showToast('Network error: Is the backend running?', 'error');
    }
    setLoading(false);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('userInfo');
    window.dispatchEvent(new Event('user-changed'));
    setView(null);
    window.showToast('Successfully logged out.', 'info');
  };

  const actualView = !user && !view ? 'login' : view;

  return (
    <>
      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed', top: '2rem', left: '50%', transform: 'translateX(-50%)',
          background: toast.type === 'success' ? '#10b981' : '#3b82f6',
          color: 'white', padding: '1rem 2rem', borderRadius: '999px',
          fontWeight: 600, zIndex: 10000, boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          animation: 'slideDown 0.3s ease-out'
        }}>
          ✓ {toast.msg}
        </div>
      )}

      {/* Floating Profile / Auth Button */}
      <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9000 }}>
        {user ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
            <button className="profile-btn" onClick={() => setView(actualView === 'profile' ? null : 'profile')} style={{ background: 'var(--surface, #fff)' }}>
              <div className="profile-avatar">{user.name.charAt(0)}</div>
              <span>{user.name}</span>
            </button>
            {actualView === 'profile' && (
              <div style={{ background: 'var(--surface, #fff)', padding: '1rem', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', border: '1px solid var(--border, #eee)', color: 'var(--text)' }}>
                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{user.name}</div>
                <div style={{ fontSize: '0.85rem', color: 'gray', marginBottom: '1rem' }}>{user.email}</div>
                <button onClick={handleLogout} style={{ width: '100%', padding: '0.5rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Sign Out</button>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Auth Modal overlay */}
      {(!user || actualView === 'login' || actualView === 'register') && (
        <div className="auth-overlay" onClick={(e) => user && e.target.className === 'auth-overlay' && setView(null)}>
          <div className="auth-modal">
            {user && <div className="auth-close" onClick={() => setView(null)}>×</div>}
            <h2 className="auth-title">{actualView === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
            <p className="auth-subtitle">{actualView === 'login' ? 'Enter your details to access your account.' : 'Join us to access premium features.'}</p>
            
            <form onSubmit={handleAuthSubmit}>
              {actualView === 'register' && !otpSent && (
                <input 
                  type="text" 
                  className="auth-input" 
                  placeholder="Full Name" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
              )}
              {!otpSent && (
                <>
                  <input 
                    type="email" 
                    className="auth-input" 
                    placeholder="Email Address" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                  <input 
                    type="password" 
                    className="auth-input" 
                    placeholder="Password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                  />
                </>
              )}

              {actualView === 'register' && otpSent && (
                <>
                  <p style={{fontSize: '0.85rem', color: 'gray', marginBottom: '1rem'}}>
                    OTP sent to {email}. It will expire in 10 minutes.
                  </p>
                  <input 
                    type="text" 
                    className="auth-input" 
                    placeholder="Enter 6-digit OTP" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required 
                  />
                  <div style={{textAlign: 'right', fontSize: '0.8rem', marginBottom: '1rem'}}>
                    <span style={{cursor: 'pointer', color: 'var(--primary)'}} onClick={() => setOtpSent(false)}>Edit Details / Resend OTP</span>
                  </div>
                </>
              )}
              
              <button type="submit" className="auth-btn" disabled={loading}>
                {loading ? 'Processing...' : (actualView === 'login' ? 'Sign In' : (otpSent ? 'Verify & Register' : 'Send OTP'))}
              </button>
            </form>

            <div className="auth-switch">
              {actualView === 'login' ? 'Don’t have an account?' : 'Already have an account?'} 
              <span onClick={() => {
                  setView(actualView === 'login' ? 'register' : 'login');
                  setPassword(''); // Clear password on switch
                  setOtpSent(false);
              }}>
                {actualView === 'login' ? 'Sign up' : 'Log in'}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
