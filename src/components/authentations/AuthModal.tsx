'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export default function AuthModal() {
  const {
    isAuthModalOpen,
    authModalMode,
    closeAuthModal,
    setAuthModalMode,
    login,
    register,
  } = useAuth();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Reset form when modal closes or mode switches
  useEffect(() => {
    setErrorMessage('');
    setEmail('');
    setPassword('');
    setName('');
    setMobile('');
    setShowPassword(false);
  }, [authModalMode, isAuthModalOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isAuthModalOpen) {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (authModalMode === 'login') {
      if (!email.trim()) {
        setErrorMessage('Please enter your email address');
        return;
      }
      if (!password) {
        setErrorMessage('Please enter your password');
        return;
      }

      setLoading(true);
      const res = await login(email, password);
      setLoading(false);

      if (res.success) {
        closeAuthModal();
      } else {
        setErrorMessage(res.error || 'Invalid email or password');
      }
    } else {
      // Signup mode
      if (!name.trim()) {
        setErrorMessage('Please enter your full name');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setErrorMessage('Please enter a valid email address');
        return;
      }
      if (!password || password.length < 6) {
        setErrorMessage('Password must be at least 6 characters');
        return;
      }
      if (!mobile.trim() || mobile.trim().length < 8) {
        setErrorMessage('Please enter a valid mobile number');
        return;
      }

      setLoading(true);
      const res = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        mobile: mobile.trim(),
      });
      setLoading(false);

      if (res.success) {
        closeAuthModal();
      } else {
        setErrorMessage(res.error || 'Failed to create account');
      }
    }
  };

  const handleFillDemo = () => {
    setEmail('demo@career.com');
    setPassword('password123');
    setErrorMessage('');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(10, 15, 30, 0.65)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        padding: '20px',
        animation: 'fadeInOverlay 0.2s ease-out',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      {/* Modal Dialog Card */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '860px',
          maxHeight: '90vh',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.35), 0 10px 25px -5px rgba(0, 0, 0, 0.1)',
          display: 'grid',
          gridTemplateColumns: '360px 1fr',
          overflow: 'hidden',
          animation: 'scaleInModal 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="auth-modal-window"
      >
        {/* Circular Close Button (X) at Top Right */}
        <button
          type="button"
          onClick={closeAuthModal}
          title="Close"
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: '#f1f5f9',
            border: 'none',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 20,
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#e2e8f0';
            e.currentTarget.style.color = '#0f172a';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#f1f5f9';
            e.currentTarget.style.color = '#64748b';
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* ── Left Side: Deep Night Graphic & Community Branding ── */}
        <div
          className="auth-modal-sidebar"
          style={{
            background: 'linear-gradient(180deg, #0d1e3d 0%, #08142b 100%)',
            padding: '40px 32px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            color: '#ffffff',
          }}
        >
          {/* Subtle Ambient Night Glows */}
          <div
            style={{
              position: 'absolute',
              top: '-10%',
              left: '-20%',
              width: '260px',
              height: '260px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(37, 99, 235, 0.25) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Top Branding */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                  backdropFilter: 'blur(4px)',
                }}
              >
                ✨
              </div>
              <span
                style={{
                  fontSize: '1.28rem',
                  fontWeight: 750,
                  letterSpacing: '-0.02em',
                  color: '#ffffff',
                }}
              >
                Skye Careers
              </span>
            </div>
          </div>

          {/* Center Graphic: Night Windows / City Illustration */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              margin: '30px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: '220px',
                height: '190px',
                borderRadius: '18px',
                background: 'linear-gradient(180deg, rgba(19, 39, 77, 0.8) 0%, rgba(13, 27, 54, 0.95) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.35)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Star dots */}
              <div style={{ position: 'absolute', top: 18, left: 24, width: 2, height: 2, backgroundColor: '#ffffff', borderRadius: '50%', opacity: 0.8 }} />
              <div style={{ position: 'absolute', top: 32, right: 38, width: 3, height: 3, backgroundColor: '#93c5fd', borderRadius: '50%', opacity: 0.9 }} />
              <div style={{ position: 'absolute', top: 60, left: 80, width: 2, height: 2, backgroundColor: '#ffffff', borderRadius: '50%', opacity: 0.6 }} />

              {/* Lit windows representing careers */}
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '10px' }}>
                {/* Window 1 */}
                <div
                  style={{
                    flex: 1,
                    height: '80px',
                    borderRadius: '10px',
                    background: 'linear-gradient(180deg, #fef08a 0%, #fde047 100%)',
                    boxShadow: '0 0 20px rgba(253, 224, 71, 0.35)',
                    padding: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ fontSize: '0.9rem' }}>💼</div>
                  <div style={{ height: '4px', width: '60%', backgroundColor: '#ca8a04', borderRadius: '2px' }} />
                </div>
                {/* Window 2 */}
                <div
                  style={{
                    flex: 1,
                    height: '80px',
                    borderRadius: '10px',
                    background: 'linear-gradient(180deg, #bfdbfe 0%, #60a5fa 100%)',
                    boxShadow: '0 0 20px rgba(96, 165, 250, 0.35)',
                    padding: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ fontSize: '0.9rem' }}>🚀</div>
                  <div style={{ height: '4px', width: '75%', backgroundColor: '#1d4ed8', borderRadius: '2px' }} />
                </div>
              </div>

              {/* Bottom tag */}
              <div
                style={{
                  padding: '6px 10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: '8px',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: '#93c5fd',
                  textAlign: 'center',
                }}
              >
                10,000+ Opportunities Open
              </div>
            </div>
          </div>

          {/* Bottom Headline */}
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 750,
                letterSpacing: '0.08em',
                color: '#93c5fd',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              JOIN THE COMMUNITY
            </div>
            <h2
              style={{
                margin: 0,
                fontSize: '1.5rem',
                fontWeight: 800,
                lineHeight: 1.25,
                color: '#ffffff',
                letterSpacing: '-0.02em',
              }}
            >
              Find your dream career
            </h2>
          </div>
        </div>

        {/* ── Right Side: Dynamic Form (Login or Signup) ── */}
        <div
          style={{
            padding: '38px 36px 32px',
            overflowY: 'auto',
            maxHeight: '85vh',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: '22px' }}>
            <h2
              style={{
                margin: '0 0 6px 0',
                fontSize: '1.75rem',
                fontWeight: 800,
                color: '#0f172a',
                letterSpacing: '-0.025em',
              }}
            >
              {authModalMode === 'login' ? 'Welcome Back' : 'Create an Account'}
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: '0.92rem',
                color: '#64748b',
              }}
            >
              {authModalMode === 'login'
                ? 'Log in to your account.'
                : 'Join Skye Careers to apply & save opportunities.'}
            </p>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              style={{
                marginBottom: '16px',
                padding: '10px 14px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '10px',
                color: '#b91c1c',
                fontSize: '0.86rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>⚠️</span>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Continue with Google Button */}
          <button
            type="button"
            onClick={() => {
              alert('Google login is enabled for production. Use credentials or demo login below!');
            }}
            style={{
              width: '100%',
              padding: '11px 16px',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              color: '#334155',
              fontSize: '0.92rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f8fafc';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z" />
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.92 0 12s.45 3.85 1.24 5.42l4.04-3.15z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Divider */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              margin: '20px 0 18px',
            }}
          >
            <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
            <span
              style={{
                padding: '0 12px',
                fontSize: '0.74rem',
                fontWeight: 700,
                color: '#94a3b8',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {authModalMode === 'login' ? 'OR LOGIN WITH EMAIL' : 'OR SIGN UP WITH EMAIL'}
            </span>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/* Full Name (Signup only) */}
            {authModalMode === 'signup' && (
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: '#334155',
                    textTransform: 'uppercase',
                    marginBottom: '6px',
                  }}
                >
                  FULL NAME
                </label>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '0 12px',
                  }}
                >
                  <span style={{ color: '#94a3b8', marginRight: '8px', fontSize: '0.95rem' }}>👤</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    style={{
                      width: '100%',
                      padding: '11px 0',
                      border: 'none',
                      outline: 'none',
                      backgroundColor: 'transparent',
                      fontSize: '0.92rem',
                      color: '#0f172a',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Email Address */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  color: '#334155',
                  textTransform: 'uppercase',
                  marginBottom: '6px',
                }}
              >
                EMAIL ADDRESS
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '0 12px',
                }}
              >
                <span style={{ color: '#94a3b8', marginRight: '8px', fontSize: '0.95rem' }}>✉️</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  autoComplete="email"
                  style={{
                    width: '100%',
                    padding: '11px 0',
                    border: 'none',
                    outline: 'none',
                    backgroundColor: 'transparent',
                    fontSize: '0.92rem',
                    color: '#0f172a',
                  }}
                />
              </div>
            </div>

            {/* Mobile (Signup only) */}
            {authModalMode === 'signup' && (
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: '#334155',
                    textTransform: 'uppercase',
                    marginBottom: '6px',
                  }}
                >
                  MOBILE NUMBER
                </label>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '0 12px',
                  }}
                >
                  <span style={{ color: '#475569', fontWeight: 650, fontSize: '0.86rem', marginRight: '8px' }}>+91</span>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="Enter 10-digit number"
                    maxLength={10}
                    style={{
                      width: '100%',
                      padding: '11px 0',
                      border: 'none',
                      outline: 'none',
                      backgroundColor: 'transparent',
                      fontSize: '0.92rem',
                      color: '#0f172a',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  color: '#334155',
                  textTransform: 'uppercase',
                  marginBottom: '6px',
                }}
              >
                PASSWORD
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '0 12px',
                }}
              >
                <span style={{ color: '#94a3b8', marginRight: '8px', fontSize: '0.95rem' }}>🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={authModalMode === 'login' ? 'current-password' : 'new-password'}
                  style={{
                    width: '100%',
                    padding: '11px 0',
                    border: 'none',
                    outline: 'none',
                    backgroundColor: 'transparent',
                    fontSize: '0.92rem',
                    color: '#0f172a',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                    padding: '4px',
                  }}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>

              {/* Forgot password */}
              {authModalMode === 'login' && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <span
                    onClick={() => alert('Password reset link will be sent to your registered email.')}
                    style={{
                      color: '#2563eb',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Forgot password?
                  </span>
                </div>
              )}
            </div>

            {/* Big Dark Blue Continue Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '6px',
                width: '100%',
                padding: '13px 20px',
                backgroundColor: loading ? '#64748b' : '#1e2b6a',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                fontSize: '1rem',
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.15s ease, transform 0.1s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(30, 43, 106, 0.25)',
              }}
              onMouseEnter={(e) => {
                if (!loading) e.currentTarget.style.backgroundColor = '#162256';
              }}
              onMouseLeave={(e) => {
                if (!loading) e.currentTarget.style.backgroundColor = '#1e2b6a';
              }}
            >
              {loading ? (
                <span>Please wait...</span>
              ) : (
                'Continue'
              )}
            </button>
          </form>

          {/* Quick Demo Credentials shortcut (in Login mode) */}
          {authModalMode === 'login' && (
            <div
              style={{
                marginTop: '16px',
                padding: '8px 12px',
                backgroundColor: '#f8fafc',
                borderRadius: '8px',
                border: '1px dashed #cbd5e1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ fontSize: '0.76rem', color: '#475569' }}>
                <strong>Demo:</strong> demo@career.com
              </div>
              <button
                type="button"
                onClick={handleFillDemo}
                style={{
                  backgroundColor: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#1d4ed8',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  fontSize: '0.72rem',
                  fontWeight: 650,
                  cursor: 'pointer',
                }}
              >
                Fill Demo
              </button>
            </div>
          )}

          {/* Bottom Switch between Login and Signup */}
          <div
            style={{
              marginTop: '18px',
              textAlign: 'center',
              fontSize: '0.88rem',
              color: '#64748b',
            }}
          >
            {authModalMode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => setAuthModalMode('signup')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0,
                    fontSize: '0.88rem',
                  }}
                >
                  signup
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setAuthModalMode('login')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0,
                    fontSize: '0.88rem',
                  }}
                >
                  login
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes fadeInOverlay {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleInModal {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
        @media (max-width: 768px) {
          .auth-modal-window {
            grid-template-columns: 1fr !important;
            max-width: 440px !important;
          }
          .auth-modal-sidebar {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
