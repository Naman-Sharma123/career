'use client';

import React, { useState, useEffect } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import { useAuth } from './AuthContext';
import SignalLogo from '@/components/signal/SignalLogo';

export default function AuthModal() {
  const {
    isAuthModalOpen,
    authModalMode,
    closeAuthModal,
    setAuthModalMode,
    login,
    register,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setErrorMessage('');
    setEmail('');
    setPassword('');
    setName('');
    setMobile('');
    setShowPassword(false);
  }, [authModalMode, isAuthModalOpen]);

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

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 13px',
    borderRadius: '10px',
    border: '1px solid #D2D6CE',
    backgroundColor: '#FAFAF7',
    color: '#171B18',
    fontSize: '0.94rem',
    outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.82rem',
    fontWeight: 600,
    color: '#171B18',
    marginBottom: '6px',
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
        backgroundColor: 'rgba(11, 13, 14, 0.6)',
        backdropFilter: 'blur(6px)',
        padding: '20px',
        animation: 'fadeInOverlay 0.18s ease-out',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '430px',
          maxHeight: '92vh',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E5E7E1',
          boxShadow: '0 24px 64px rgba(23, 27, 24, 0.22)',
          padding: '28px',
          color: '#171B18',
        }}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            border: '1px solid #E5E7E1',
            backgroundColor: '#FAFAF7',
            color: '#555E57',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>

        <div style={{ marginBottom: '18px' }}>
          <SignalLogo size="sm" variant="light" />
        </div>

        <div
          style={{
            display: 'inline-flex',
            padding: '4px',
            borderRadius: '10px',
            backgroundColor: '#F5F4EF',
            border: '1px solid #E5E7E1',
            marginBottom: '20px',
          }}
        >
          <button
            type="button"
            onClick={() => setAuthModalMode('login')}
            style={{
              padding: '6px 14px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: authModalMode === 'login' ? '#C5FF65' : 'transparent',
              color: authModalMode === 'login' ? '#171B18' : '#555E57',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setAuthModalMode('signup')}
            style={{
              padding: '6px 14px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: authModalMode === 'signup' ? '#C5FF65' : 'transparent',
              color: authModalMode === 'signup' ? '#171B18' : '#555E57',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Create account
          </button>
        </div>

        <h2 className="sig-display" style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '4px', color: '#171B18' }}>
          {authModalMode === 'login' ? 'Access your workspace' : 'Join Skye Careers'}
        </h2>
        <p style={{ fontSize: '0.92rem', color: '#555E57', marginBottom: '20px' }}>
          {authModalMode === 'login'
            ? 'Sign in to sync saved roles and opportunity alerts.'
            : 'Discover what moves your career forward.'}
        </p>

        {errorMessage && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FCA5A5',
              color: '#B91C1C',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginBottom: '16px',
            }}
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {authModalMode === 'signup' && (
            <>
              <div>
                <label style={labelStyle}>Full name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Mobile number</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  style={inputStyle}
                />
              </div>
            </>
          )}

          <div>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={authModalMode === 'signup' ? 'At least 6 characters' : 'Enter password'}
                style={{ ...inputStyle, paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'none',
                  color: '#555E57',
                  cursor: 'pointer',
                  display: 'flex',
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="sig-btn-primary"
            style={{
              marginTop: '6px',
              padding: '12px 16px',
              fontSize: '0.94rem',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading
              ? 'Authenticating...'
              : authModalMode === 'login'
              ? 'Sign in →'
              : 'Create account →'}
          </button>
        </form>
      </div>
    </div>
  );
}
