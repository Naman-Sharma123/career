'use client';

import React from 'react';

interface SignalLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  variant?: 'dark' | 'light';
}

export default function SignalLogo({ size = 'md', showTagline = false, variant = 'dark' }: SignalLogoProps) {
  const iconSize = size === 'sm' ? 22 : size === 'lg' ? 32 : 26;
  const fontSize = size === 'sm' ? '0.92rem' : size === 'lg' ? '1.3rem' : '1.04rem';
  const isLight = variant === 'light';

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', userSelect: 'none' }}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="7"
          fill={isLight ? '#0B0D0E' : '#15191A'}
          stroke={isLight ? '#0B0D0E' : 'rgba(255,255,255,0.12)'}
          strokeWidth="1.2"
        />
        <circle cx="14" cy="14" r="8.5" stroke="rgba(197,255,101,0.35)" strokeWidth="1.2" />
        <circle cx="14" cy="14" r="4.5" stroke="rgba(197,255,101,0.65)" strokeWidth="1.2" />
        <circle cx="14" cy="14" r="2" fill="#C5FF65" />
        <circle cx="19.5" cy="8.5" r="1.6" fill="#C5FF65" />
      </svg>
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span
          className="sig-display"
          style={{
            fontWeight: 700,
            fontSize,
            letterSpacing: '0.04em',
            color: isLight ? '#0B0D0E' : '#F3F5F1',
            transition: 'color 0.2s ease',
          }}
        >
          SKYE <span style={{ color: isLight ? '#3F6212' : '#C5FF65' }}>CAREERS</span>
        </span>
        {showTagline && (
          <span
            className="sig-mono"
            style={{
              fontSize: '0.62rem',
              color: isLight ? '#6B7280' : '#626C66',
              letterSpacing: '0.08em',
              marginTop: '3px',
            }}
          >
            OPPORTUNITY INTELLIGENCE
          </span>
        )}
      </span>
    </span>
  );
}
