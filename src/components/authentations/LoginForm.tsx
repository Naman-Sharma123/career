'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from './AuthContext';

interface LoginFormProps {
  onSuccess?: () => void;
  redirectTo?: string;
}

export default function LoginForm({ onSuccess, redirectTo }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = redirectTo || searchParams.get('redirect') || '/';

  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [otpNotice, setOtpNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim()) {
      setErrorMessage('Please enter your Email ID or Username');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(redirectTarget);
      }
    } else {
      setErrorMessage(result.error || 'Invalid credentials. Please try again.');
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
        width: '100%',
        maxWidth: '440px',
        margin: '0 auto',
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.08), 0 2px 10px rgba(0, 0, 0, 0.03)',
        border: '1px solid rgba(226, 232, 240, 0.9)',
        padding: '36px 32px 32px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        boxSizing: 'border-box',
      }}
    >
      {/* Title */}
      <h1
        style={{
          margin: '0 0 24px 0',
          fontSize: '1.75rem',
          fontWeight: 700,
          color: '#171A40',
          letterSpacing: '-0.02em',
        }}
      >
        Login
      </h1>

      {/* Error Banner */}
      {errorMessage && (
        <div
          style={{
            marginBottom: '20px',
            padding: '11px 14px',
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
          <span style={{ fontSize: '1rem' }}>⚠️</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* OTP Demo Notice Banner */}
      {otpNotice && (
        <div
          style={{
            marginBottom: '20px',
            padding: '11px 14px',
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '10px',
            color: '#1e40af',
            fontSize: '0.86rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>OTP login is simulated. Use password or quick demo credentials!</span>
          <button
            type="button"
            onClick={() => setOtpNotice(false)}
            style={{ background: 'none', border: 'none', color: '#1e40af', cursor: 'pointer', fontWeight: 700 }}
          >
            ✕
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Email / Username Field */}
        <div>
          <label
            htmlFor="login-email"
            style={{
              display: 'block',
              fontSize: '0.92rem',
              fontWeight: 600,
              color: '#1e293b',
              marginBottom: '7px',
            }}
          >
            Email ID / Username
          </label>
          <input
            id="login-email"
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter Email ID / Username"
            autoComplete="username"
            style={{
              width: '100%',
              padding: '12px 14px',
              fontSize: '0.94rem',
              color: '#0f172a',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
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

        {/* Password Field */}
        <div>
          <label
            htmlFor="login-password"
            style={{
              display: 'block',
              fontSize: '0.92rem',
              fontWeight: 600,
              color: '#1e293b',
              marginBottom: '7px',
            }}
          >
            Password
          </label>
          <div style={{ position: 'relative', width: '100%' }}>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              autoComplete="current-password"
              style={{
                width: '100%',
                padding: '12px 64px 12px 14px',
                fontSize: '0.94rem',
                color: '#0f172a',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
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
            {/* Show / Hide toggle button inside input */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '12px',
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

          {/* Forgot Password link */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '7px' }}>
            <span
              onClick={() => alert('Password reset link will be sent to your registered email.')}
              style={{
                color: '#2563eb',
                fontSize: '0.84rem',
                fontWeight: 500,
                cursor: 'pointer',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
              onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
            >
              Forgot Password?
            </span>
          </div>
        </div>

        {/* Primary Blue Login Button */}
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '13px 18px',
            backgroundColor: loading ? '#93c5fd' : '#3874cb',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: 650,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.18s ease, transform 0.1s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 2px 6px rgba(56, 116, 203, 0.25)',
          }}
          onMouseEnter={(e) => {
            if (!loading) e.currentTarget.style.backgroundColor = '#2c62b2';
          }}
          onMouseLeave={(e) => {
            if (!loading) e.currentTarget.style.backgroundColor = '#3874cb';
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
              <span>Logging in...</span>
            </>
          ) : (
            'Login'
          )}
        </button>

        {/* Use OTP to Login */}
        <div style={{ textAlign: 'center', marginTop: '-4px' }}>
          <button
            type="button"
            onClick={() => setOtpNotice(true)}
            style={{
              background: 'none',
              border: 'none',
              color: '#3874cb',
              fontSize: '0.94rem',
              fontWeight: 550,
              cursor: 'pointer',
              textDecoration: 'none',
              padding: '4px',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
            onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
          >
            Use OTP to Login
          </button>
        </div>

        {/* Divider: ─── Or ─── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            margin: '2px 0',
          }}
        >
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
          <span
            style={{
              padding: '0 12px',
              fontSize: '0.84rem',
              color: '#94a3b8',
              fontWeight: 500,
            }}
          >
            Or
          </span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
        </div>

        {/* Google Sign-in Pill Button */}
        <button
          type="button"
          onClick={() => {
            alert('Google authentication is connected in production mode. You can sign in using demo credentials or registration.');
          }}
          style={{
            width: '100%',
            padding: '11px 18px',
            backgroundColor: '#ffffff',
            color: '#334155',
            border: '1px solid #e2e8f0',
            borderRadius: '9999px',
            fontSize: '0.92rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            transition: 'background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease',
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
          {/* Google Multi-Color SVG Icon */}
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
          <span>Sign in with Google</span>
        </button>
      </form>

      {/* Demo Credentials Quick-Fill helper */}
      <div
        style={{
          marginTop: '22px',
          padding: '10px 14px',
          backgroundColor: '#f8fafc',
          borderRadius: '10px',
          border: '1px dashed #cbd5e1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div style={{ fontSize: '0.78rem', color: '#475569' }}>
          <strong>Quick Demo:</strong> demo@career.com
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
            fontSize: '0.74rem',
            fontWeight: 650,
            cursor: 'pointer',
          }}
        >
          Fill Demo
        </button>
      </div>

      {/* Switch to Signup */}
      <div
        style={{
          marginTop: '20px',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: '#64748b',
        }}
      >
        Don&apos;t have an account?{' '}
        <Link
          href={`/signup${searchParams.get('redirect') ? `?redirect=${encodeURIComponent(searchParams.get('redirect')!)}` : ''}`}
          style={{
            color: '#2563eb',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Register for free
        </Link>
      </div>

      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
