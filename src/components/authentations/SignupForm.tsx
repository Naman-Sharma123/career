'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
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

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '430px',
        backgroundColor: '#FFFFFF',
        borderRadius: '16px',
        border: '1px solid #E5E7E1',
        boxShadow: '0 4px 20px rgba(23, 27, 24, 0.05)',
        padding: '32px 28px',
        color: '#171B18',
      }}
    >
      <div style={{ marginBottom: '22px' }}>
        <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600, textTransform: 'uppercase' }}>
          New Profile
        </span>
        <h1 className="sig-display" style={{ fontSize: '1.85rem', fontWeight: 700, letterSpacing: '-0.02em', marginTop: '4px', marginBottom: '4px', color: '#171B18' }}>
          Create account
        </h1>
        <p style={{ fontSize: '0.94rem', color: '#555E57' }}>
          Bookmark roles and discover high-signal opportunities.
        </p>
      </div>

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
        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#171B18', marginBottom: '6px' }}>
            Full name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#171B18', marginBottom: '6px' }}>
            Email address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#171B18', marginBottom: '6px' }}>
            Mobile number
          </label>
          <input
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="+91 98765 43210"
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#171B18', marginBottom: '6px' }}>
            Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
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
          {loading ? 'Creating account...' : 'Create account →'}
        </button>
      </form>

      <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #E5E7E1', textAlign: 'center', fontSize: '0.88rem', color: '#555E57' }}>
        Already have an account?{' '}
        <Link href="/login" style={{ color: '#171B18', fontWeight: 700, textDecoration: 'underline' }}>
          Sign in
        </Link>
      </div>
    </div>
  );
}
