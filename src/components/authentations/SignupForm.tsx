'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from './AuthContext';

interface SignupFormProps {
  onSuccess?: () => void;
  redirectTo?: string;
}

export default function SignupForm({ onSuccess, redirectTo }: SignupFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = redirectTo || searchParams.get('redirect') || '/';

  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim()) {
      setErrorMessage('Please enter your full name');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long');
      return;
    }
    if (!mobile.trim() || mobile.trim().length < 8) {
      setErrorMessage('Please enter a valid mobile number');
      return;
    }

    setLoading(true);
    const result = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      mobile: mobile.trim(),
    });
    setLoading(false);

    if (result.success) {
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(redirectTarget);
      }
    } else {
      setErrorMessage(result.error || 'Failed to create account. Please try again.');
    }
  };

  return (
    <div
      className="glass-auth-card"
      style={{
        width: '100%',
        maxWidth: '430px',
        margin: '0 auto',
        backgroundColor: 'rgba(20, 24, 40, 0.85)',
        backdropFilter: 'blur(24px) saturate(140%)',
        WebkitBackdropFilter: 'blur(24px) saturate(140%)',
        borderRadius: '24px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 10px 30px -5px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.12)',
        padding: '38px 34px 34px',
        color: '#ffffff',
        fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        boxSizing: 'border-box',
        position: 'relative',
      }}
    >
      {/* ── Brand Diamond Icon + Title ── */}
      <div style={{ textAlign: 'center', marginBottom: '6px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '14px',
          }}
        >
          <span style={{ color: '#dfb264', fontSize: '0.86rem' }}>◆</span>
          <span
            style={{
              fontSize: '0.88rem',
              fontWeight: 800,
              letterSpacing: '0.12em',
              color: '#ffffff',
              textTransform: 'uppercase',
            }}
          >
            [BRAND]
          </span>
        </div>

        {/* Headline in Serif Typography */}
        <h1
          style={{
            margin: '0 0 6px 0',
            fontFamily: '"Newsreader", "Playfair Display", Georgia, "Times New Roman", serif',
            fontSize: '2.1rem',
            fontWeight: 700,
            color: '#ffffff',
            letterSpacing: '-0.01em',
            lineHeight: 1.2,
          }}
        >
          Create account
        </h1>

        {/* Subtitle */}
        <p
          style={{
            margin: '0 0 24px 0',
            fontSize: '0.92rem',
            color: '#8f9cae',
            lineHeight: 1.4,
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
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.28)',
            borderRadius: '10px',
            color: '#fca5a5',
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
          alert('Google authentication is connected in production mode.');
        }}
        style={{
          width: '100%',
          height: '46px',
          backgroundColor: 'rgba(255, 255, 255, 0.06)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          color: '#ffffff',
          fontSize: '0.92rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          boxSizing: 'border-box',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        }}
      >
        <span>Continue with Google</span>
      </button>

      {/* ── OR Divider ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          margin: '22px 0 20px',
        }}
      >
        <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
        <span
          style={{
            padding: '0 14px',
            fontSize: '0.7rem',
            fontWeight: 700,
            color: '#64748b',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          OR
        </span>
        <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
      </div>

      {/* ── Form ── */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Full Name */}
        <div>
          <label
            htmlFor="signup-name"
            style={{
              display: 'block',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#8e97a8',
              textTransform: 'uppercase',
              marginBottom: '7px',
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
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '0 14px',
              boxSizing: 'border-box',
              transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              style={{
                width: '100%',
                padding: '0 0 0 10px',
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                fontSize: '0.94rem',
                color: '#ffffff',
              }}
            />
          </div>
        </div>

        {/* Email Address */}
        <div>
          <label
            htmlFor="signup-email"
            style={{
              display: 'block',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#8e97a8',
              textTransform: 'uppercase',
              marginBottom: '7px',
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
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '0 14px',
              boxSizing: 'border-box',
              transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <input
              id="signup-email"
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
                fontSize: '0.94rem',
                color: '#ffffff',
              }}
            />
          </div>
        </div>

        {/* Mobile Number */}
        <div>
          <label
            htmlFor="signup-mobile"
            style={{
              display: 'block',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#8e97a8',
              textTransform: 'uppercase',
              marginBottom: '7px',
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
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '0 14px',
              boxSizing: 'border-box',
              transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <span style={{ color: '#8e97a8', fontWeight: 650, fontSize: '0.86rem', marginRight: '6px' }}>+91</span>
            <input
              id="signup-mobile"
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="Enter 10-digit number"
              maxLength={10}
              style={{
                width: '100%',
                padding: 0,
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                fontSize: '0.94rem',
                color: '#ffffff',
              }}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="signup-password"
            style={{
              display: 'block',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#8e97a8',
              textTransform: 'uppercase',
              marginBottom: '7px',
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
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '0 14px',
              boxSizing: 'border-box',
              transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password (min 6 chars)"
              autoComplete="new-password"
              style={{
                width: '100%',
                padding: '0 10px',
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                fontSize: '0.94rem',
                color: '#ffffff',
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
        </div>

        {/* ── Honey-Gold CTA Button (Create account) ── */}
        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: '8px',
            width: '100%',
            height: '48px',
            background: loading
              ? '#a38448'
              : 'linear-gradient(180deg, #e5b96c 0%, #d4a04d 100%)',
            color: '#15161d',
            border: 'none',
            borderRadius: '12px',
            fontSize: '1rem',
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 4px 18px rgba(212, 160, 77, 0.28)',
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              e.currentTarget.style.filter = 'brightness(1.05)';
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 6px 22px rgba(212, 160, 77, 0.38)';
            }
          }}
          onMouseLeave={(e) => {
            if (!loading) {
              e.currentTarget.style.filter = 'none';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 18px rgba(212, 160, 77, 0.28)';
            }
          }}
        >
          {loading ? <span>Creating account...</span> : 'Create account'}
        </button>
      </form>

      {/* ── Bottom Link (Already have an account? Log in) ── */}
      <div
        style={{
          marginTop: '22px',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: '#8e97a8',
        }}
      >
        Already have an account?{' '}
        <Link
          href={`/login${searchParams.get('redirect') ? `?redirect=${encodeURIComponent(searchParams.get('redirect')!)}` : ''}`}
          style={{
            color: '#dfb264',
            fontWeight: 700,
            textDecoration: 'none',
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#efc77e')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#dfb264')}
        >
          Log in
        </Link>
      </div>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,600;0,6..72,700;1,6..72,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .glass-input-wrapper:focus-within {
          border-color: #dfb264 !important;
          box-shadow: 0 0 0 3px rgba(223, 178, 100, 0.15) !important;
        }
        .glass-auth-card input::placeholder {
          color: #64748b !important;
        }
      `}</style>
    </div>
  );
}
