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
      style={{
        width: '100%',
        maxWidth: '820px',
        margin: '0 auto',
        backgroundColor: '#ffffff',
        borderRadius: '24px',
        boxShadow: '0 20px 50px -12px rgba(15, 23, 42, 0.09), 0 2px 10px rgba(0, 0, 0, 0.03)',
        border: '1px solid rgba(226, 232, 240, 0.9)',
        padding: '38px 40px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        boxSizing: 'border-box',
      }}
    >
      {/* Header Section */}
      <div style={{ marginBottom: '30px' }}>
        <h1
          style={{
            margin: '0 0 6px 0',
            fontSize: '1.75rem',
            fontWeight: 750,
            color: '#171A40',
            letterSpacing: '-0.025em',
          }}
        >
          Create your Career profile
        </h1>
        <p
          style={{
            margin: 0,
            fontSize: '0.94rem',
            color: '#64748b',
          }}
        >
          Search &amp; apply to jobs from India&apos;s No.1 Job Site
        </p>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div
          style={{
            marginBottom: '24px',
            padding: '12px 16px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '10px',
            color: '#b91c1c',
            fontSize: '0.88rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span style={{ fontSize: '1rem' }}>⚠️</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Responsive Split Container: Left Form | Divider | Right Social & Perks */}
      <div
        className="signup-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 240px',
          gap: '36px',
          alignItems: 'start',
        }}
      >
        {/* ── Left Column: Inputs Form ── */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 1. Full name */}
          <div>
            <label
              htmlFor="signup-name"
              style={{
                display: 'block',
                fontSize: '0.92rem',
                fontWeight: 650,
                color: '#1e293b',
                marginBottom: '7px',
              }}
            >
              Full name<span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What is your name?"
              style={{
                width: '100%',
                padding: '13px 16px',
                fontSize: '0.94rem',
                color: '#0f172a',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#2563eb';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#cbd5e1';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* 2. Email ID */}
          <div>
            <label
              htmlFor="signup-email"
              style={{
                display: 'block',
                fontSize: '0.92rem',
                fontWeight: 650,
                color: '#1e293b',
                marginBottom: '7px',
              }}
            >
              Email ID<span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Tell us your Email ID"
              style={{
                width: '100%',
                padding: '13px 16px',
                fontSize: '0.94rem',
                color: '#0f172a',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#2563eb';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#cbd5e1';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color: '#64748b' }}>
              We&apos;ll send relevant jobs and updates to this email
            </p>
          </div>

          {/* 3. Password */}
          <div>
            <label
              htmlFor="signup-password"
              style={{
                display: 'block',
                fontSize: '0.92rem',
                fontWeight: 650,
                color: '#1e293b',
                marginBottom: '7px',
              }}
            >
              Password<span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div style={{ position: 'relative', width: '100%' }}>
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="(Minimum 6 characters)"
                style={{
                  width: '100%',
                  padding: '13px 64px 13px 16px',
                  fontSize: '0.94rem',
                  color: '#0f172a',
                  backgroundColor: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '12px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#2563eb';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#cbd5e1';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color: '#64748b' }}>
              This helps your account stay protected
            </p>
          </div>

          {/* 4. Mobile number */}
          <div>
            <label
              htmlFor="signup-mobile"
              style={{
                display: 'block',
                fontSize: '0.92rem',
                fontWeight: 650,
                color: '#1e293b',
                marginBottom: '7px',
              }}
            >
              Mobile number<span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: '#ffffff',
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
              }}
            >
              <div
                style={{
                  padding: '13px 14px',
                  fontSize: '0.94rem',
                  fontWeight: 600,
                  color: '#475569',
                  backgroundColor: '#f8fafc',
                  borderRight: '1px solid #e2e8f0',
                  userSelect: 'none',
                  flexShrink: 0,
                }}
              >
                +91
              </div>
              <input
                id="signup-mobile"
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="Enter your mobile number"
                maxLength={10}
                style={{
                  width: '100%',
                  padding: '13px 14px',
                  fontSize: '0.94rem',
                  color: '#0f172a',
                  border: 'none',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => {
                  const parent = e.currentTarget.parentElement;
                  if (parent) {
                    parent.style.borderColor = '#2563eb';
                    parent.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
                  }
                }}
                onBlur={(e) => {
                  const parent = e.currentTarget.parentElement;
                  if (parent) {
                    parent.style.borderColor = '#cbd5e1';
                    parent.style.boxShadow = 'none';
                  }
                }}
              />
            </div>
            <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color: '#64748b' }}>
              Recruiters will contact you on this number
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '10px',
              width: '100%',
              padding: '14px 20px',
              backgroundColor: loading ? '#93c5fd' : '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '1.02rem',
              fontWeight: 650,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.18s ease, transform 0.1s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
            }}
            onMouseEnter={(e) => {
              if (!loading) e.currentTarget.style.backgroundColor = '#1d4ed8';
            }}
            onMouseLeave={(e) => {
              if (!loading) e.currentTarget.style.backgroundColor = '#2563eb';
            }}
          >
            {loading ? (
              <>
                <span
                  style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid #ffffff',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    display: 'inline-block',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
                <span>Creating profile...</span>
              </>
            ) : (
              'Register now'
            )}
          </button>

          {/* Already registered link */}
          <div style={{ textAlign: 'center', marginTop: '6px', fontSize: '0.9rem', color: '#64748b' }}>
            Already registered?{' '}
            <Link
              href={`/login${searchParams.get('redirect') ? `?redirect=${encodeURIComponent(searchParams.get('redirect')!)}` : ''}`}
              style={{
                color: '#2563eb',
                fontWeight: 650,
                textDecoration: 'none',
              }}
            >
              Login here
            </Link>
          </div>
        </form>

        {/* ── Center Divider: Vertical line on desktop, horizontal on mobile ── */}
        <div
          className="signup-divider"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            minHeight: '340px',
            position: 'relative',
          }}
        >
          <div style={{ width: '1px', flex: 1, backgroundColor: '#e2e8f0' }} />
          <span
            style={{
              padding: '10px 0',
              fontSize: '0.86rem',
              color: '#94a3b8',
              fontWeight: 500,
            }}
          >
            Or
          </span>
          <div style={{ width: '1px', flex: 1, backgroundColor: '#e2e8f0' }} />
        </div>

        {/* ── Right Column: Google Continue + Perks ── */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            paddingTop: '6px',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '0.92rem',
                fontWeight: 650,
                color: '#1e293b',
                marginBottom: '12px',
              }}
            >
              Continue with
            </div>

            <button
              type="button"
              onClick={() => {
                alert('Google profile sync connected in production. Fill the fields to test registration!');
              }}
              style={{
                width: '100%',
                padding: '11px 18px',
                backgroundColor: '#ffffff',
                color: '#2563eb',
                border: '1.5px solid #2563eb',
                borderRadius: '9999px',
                fontSize: '0.92rem',
                fontWeight: 650,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                transition: 'background-color 0.15s ease, box-shadow 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#eff6ff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#ffffff';
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.92 0 12s.45 3.85 1.24 5.42l4.04-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>Google</span>
            </button>
          </div>

          {/* Perks list */}
          <div
            style={{
              padding: '16px 18px',
              backgroundColor: '#f8fafc',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Why Join Skye Careers?
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.82rem', color: '#475569' }}>
              <span style={{ color: '#059669', fontWeight: 800 }}>✓</span>
              <span>1-click application with verified candidate profile</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.82rem', color: '#475569' }}>
              <span style={{ color: '#059669', fontWeight: 800 }}>✓</span>
              <span>Direct messages from top hiring managers</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.82rem', color: '#475569' }}>
              <span style={{ color: '#059669', fontWeight: 800 }}>✓</span>
              <span>Instant alerts for matching high-paying jobs</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          .signup-grid {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
          .signup-divider {
            flex-direction: row !important;
            min-height: auto !important;
            height: auto !important;
            margin: 10px 0 !important;
          }
          .signup-divider > div {
            width: 100% !important;
            height: 1px !important;
          }
          .signup-divider > span {
            padding: 0 12px !important;
          }
        }
      `}</style>
    </div>
  );
}
