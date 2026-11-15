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



  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        padding: '20px',
        animation: 'fadeInOverlay 0.22s ease-out',
        boxSizing: 'border-box',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      {/* Floating Dialog Card */}
      <div
        className="glass-auth-card"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '430px',
          maxHeight: '92vh',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          border: '1px solid rgba(226, 232, 240, 0.9)',
          boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.14), 0 8px 24px -4px rgba(15, 23, 42, 0.06)',
          padding: '36px 32px 32px',
          overflowY: 'auto',
          animation: 'scaleInModal 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
          boxSizing: 'border-box',
          color: '#0f172a',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
      >
        {/* Close Button (X) at Top Right */}
        <button
          type="button"
          onClick={closeAuthModal}
          title="Close"
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 10,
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
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* ── Title & Subtitle (Brand Removed) ── */}
        <div style={{ textAlign: 'center', marginBottom: '4px' }}>
          <h1
            style={{
              margin: '0 0 6px 0',
              fontFamily: 'inherit',
              fontSize: '1.85rem',
              fontWeight: 800,
              color: '#0f172a',
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
            }}
          >
            {authModalMode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>

          <p
            style={{
              margin: '0 0 22px 0',
              fontSize: '0.9rem',
              color: '#64748b',
              lineHeight: 1.4,
              fontWeight: 450,
            }}
          >
            Your next opportunity is waiting.
          </p>
        </div>

        {/* ── Error Banner ── */}
        {errorMessage && (
          <div
            style={{
              marginBottom: '18px',
              padding: '10px 14px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '10px',
              color: '#dc2626',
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

        {/* ── Continue with Google Button ── */}
        <button
          type="button"
          onClick={() => {
            alert('Google login is enabled for production. Use credentials or demo login below!');
          }}
          style={{
            width: '100%',
            height: '46px',
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '12px',
            color: '#0f172a',
            fontSize: '0.92rem',
            fontWeight: 650,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            boxSizing: 'border-box',
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f8fafc';
            e.currentTarget.style.borderColor = '#94a3b8';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.borderColor = '#cbd5e1';
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* ── OR Divider ── */}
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
              fontSize: '0.7rem',
              fontWeight: 700,
              color: '#94a3b8',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            OR
          </span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
        </div>

        {/* ── Main Form ── */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {/* Full Name (Signup only) */}
          {authModalMode === 'signup' && (
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: '#475569',
                  textTransform: 'uppercase',
                  marginBottom: '6px',
                }}
              >
                FULL NAME
              </label>
              <div
                className="glass-input-wrapper"
                style={{
                  height: '48px',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '0 14px',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease',
                }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  style={{
                    width: '100%',
                    padding: '0 0 0 10px',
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
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: '#475569',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              EMAIL ADDRESS
            </label>
            <div
              className="glass-input-wrapper"
              style={{
                height: '48px',
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '0 14px',
                boxSizing: 'border-box',
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease',
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                style={{
                  width: '100%',
                  padding: '0 0 0 10px',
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
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: '#475569',
                  textTransform: 'uppercase',
                  marginBottom: '6px',
                }}
              >
                MOBILE NUMBER
              </label>
              <div
                className="glass-input-wrapper"
                style={{
                  height: '48px',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '0 14px',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease',
                }}
              >
                <span style={{ color: '#64748b', fontWeight: 700, fontSize: '0.86rem', marginRight: '6px' }}>+91</span>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Enter 10-digit number"
                  maxLength={10}
                  style={{
                    width: '100%',
                    padding: '0',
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
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: '#475569',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              PASSWORD
            </label>
            <div
              className="glass-input-wrapper"
              style={{
                height: '48px',
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '0 14px',
                boxSizing: 'border-box',
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease',
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete={authModalMode === 'login' ? 'current-password' : 'new-password'}
                style={{
                  width: '100%',
                  padding: '0 10px',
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
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                    <line x1="2" y1="2" x2="22" y2="22" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            {/* Forgot password */}
            {authModalMode === 'login' && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <span
                  onClick={() => alert('Password reset link will be sent to your registered email.')}
                  style={{
                    color: '#ff7700',
                    fontSize: '0.84rem',
                    fontWeight: 650,
                    cursor: 'pointer',
                    transition: 'color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#ea580c')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#ff7700')}
                >
                  Forgot password?
                </span>
              </div>
            )}
          </div>

          {/* ── Orange Gradient Primary CTA Button (Log in / Create account) ── */}
          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: authModalMode === 'login' ? '4px' : '8px',
              width: '100%',
              height: '48px',
              background: loading
                ? '#cbd5e1'
                : 'linear-gradient(135deg, #ff7700 0%, #ea580c 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '0.96rem',
              fontWeight: 800,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(255, 119, 0, 0.28)',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 6px 18px rgba(255, 119, 0, 0.38)';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 14px rgba(255, 119, 0, 0.28)';
              }
            }}
          >
            {loading ? (
              <span>Please wait...</span>
            ) : (
              authModalMode === 'login' ? 'Log in' : 'Create account'
            )}
          </button>
        </form>



        {/* ── Bottom Switch Link ── */}
        <div
          style={{
            marginTop: '22px',
            textAlign: 'center',
            fontSize: '0.88rem',
            color: '#64748b',
          }}
        >
          {authModalMode === 'login' ? (
            <>
              New here?{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('signup')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ff7700',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                  fontSize: '0.88rem',
                  transition: 'color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#ea580c')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#ff7700')}
              >
                Create an account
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
                  color: '#ff7700',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                  fontSize: '0.88rem',
                  transition: 'color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#ea580c')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#ff7700')}
              >
                Log in
              </button>
            </>
          )}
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
        .glass-input-wrapper:focus-within {
          border-color: #ff7700 !important;
          background-color: #ffffff !important;
          box-shadow: 0 0 0 3px rgba(255, 119, 0, 0.15) !important;
        }
        .glass-auth-card input::placeholder {
          color: #94a3b8 !important;
        }
      `}</style>
    </div>
  );
}
