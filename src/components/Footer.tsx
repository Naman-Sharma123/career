'use client';

import React from 'react';
import Link from 'next/link';
import SignalLogo from '@/components/signal/SignalLogo';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      style={{
        width: '100%',
        backgroundColor: '#0E1112',
        color: '#F3F5F1',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        overflow: 'hidden',
      }}
    >
      {/* Simple, Clean Footer Links Row */}
      <div
        className="ft-inner"
        style={{
          maxWidth: '1320px',
          margin: '0 auto',
          padding: '48px 24px 28px',
        }}
      >
        <div
          className="ft-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(220px, 1.4fr) repeat(3, minmax(0, 1fr))',
            gap: '32px',
          }}
        >
          <div className="ft-brand">
            <Link href="/" style={{ display: 'inline-block', marginBottom: '12px' }}>
              <SignalLogo size="md" showTagline />
            </Link>
            <p
              style={{
                fontSize: '0.86rem',
                color: '#9BA39E',
                lineHeight: 1.55,
                maxWidth: '280px',
              }}
            >
              Discover opportunities, tailor your resume, check ATS match, and apply faster.
            </p>
          </div>

          <div>
            <div
              className="sig-mono"
              style={{
                fontSize: '0.7rem',
                color: '#6F7872',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '12px',
              }}
            >
              Explore
            </div>
            <ul
              style={{
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '9px',
                fontSize: '0.86rem',
                color: '#C2C8C4',
              }}
            >
              <li><Link href="/jobs">Jobs</Link></li>
              <li><Link href="/jobs?workMode=Remote">Remote Roles</Link></li>
              <li><Link href="/internships">Internships</Link></li>
              <li><Link href="/discover">Quick Swipe</Link></li>
            </ul>
          </div>

          <div>
            <div
              className="sig-mono"
              style={{
                fontSize: '0.7rem',
                color: '#6F7872',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '12px',
              }}
            >
              Tools
            </div>
            <ul
              style={{
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '9px',
                fontSize: '0.86rem',
                color: '#C2C8C4',
              }}
            >
              <li><Link href="/journey">Career Journey</Link></li>
              <li><Link href="/resume">Resume Studio</Link></li>
              <li><Link href="/ats">ATS Checker</Link></li>
              <li><Link href="/applications">Applications</Link></li>
            </ul>
          </div>

          <div>
            <div
              className="sig-mono"
              style={{
                fontSize: '0.7rem',
                color: '#6F7872',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '12px',
              }}
            >
              Account
            </div>
            <ul
              style={{
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '9px',
                fontSize: '0.86rem',
                color: '#C2C8C4',
              }}
            >
              <li><Link href="/profile">Profile Portal</Link></li>
              <li><Link href="/saved-jobs">Saved Jobs</Link></li>
              <li><Link href="/login">Sign in</Link></li>
              <li><Link href="/register">Create account</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Roles Image Shifted Cleanly Below Links — Fully Visible & Clear */}
      <div
        className="ft-img-wrap"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '1520px',
          margin: '0 auto',
          padding: '0 12px',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '44px',
            background: 'linear-gradient(180deg, #0E1112 0%, rgba(14,17,18,0) 100%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
        <img
          className="ft-img"
          src="/images/footer-people-2550.avif"
          alt="People working across diverse roles and careers"
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
            maxHeight: '420px',
            objectFit: 'contain',
            objectPosition: 'bottom center',
            margin: '0 auto',
          }}
        />
      </div>

      {/* Slim Bottom Copyright Strip */}
      <div
        style={{
          borderTop: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: '#0A0C0D',
        }}
      >
        <div
          className="ft-copy-bar"
          style={{
            maxWidth: '1320px',
            margin: '0 auto',
            padding: '16px 24px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            fontSize: '0.78rem',
            color: '#7E8782',
          }}
        >
          <span>© {currentYear} Skye Careers. All rights reserved.</span>
          <span className="sig-mono" style={{ fontSize: '0.7rem', color: '#9BA39E' }}>
            SKYE CAREERS
          </span>
        </div>
      </div>
    </footer>
  );
}
