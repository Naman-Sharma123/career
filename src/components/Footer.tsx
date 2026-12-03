'use client';

import React from 'react';
import Link from 'next/link';
import SignalLogo from '@/components/signal/SignalLogo';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      style={{
        position: 'relative',
        width: '100%',
        backgroundColor: '#111416',
        backgroundImage:
          'linear-gradient(180deg, rgba(11, 13, 14, 0.84) 0%, rgba(17, 20, 22, 0.92) 100%), url("/images/footer-people-2550.avif")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        color: '#F3F5F1',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        padding: '56px 24px 88px',
      }}
    >
      <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        <div
          className="sig-footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(240px, 1.5fr) repeat(3, minmax(0, 1fr))',
            gap: '36px',
            paddingBottom: '44px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div>
            <Link href="/" style={{ display: 'inline-block', marginBottom: '14px' }}>
              <SignalLogo size="md" showTagline />
            </Link>
            <p style={{ fontSize: '0.88rem', color: '#929A96', lineHeight: 1.6, maxWidth: '290px', marginBottom: '16px' }}>
              Discover what moves your career forward. High-signal opportunity intelligence for builders and operators.
            </p>
           
          </div>

          <div>
            <div className="sig-mono" style={{ fontSize: '0.7rem', color: '#626C66', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
              Discovery
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: '#929A96' }}>
              <li><Link href="/jobs">Explore Jobs</Link></li>
              <li><Link href="/jobs?workMode=Remote">Remote Opportunities</Link></li>
              <li><Link href="/internships">Internships &amp; Cohorts</Link></li>
              <li><Link href="/saved-jobs">Saved Opportunities</Link></li>
            </ul>
          </div>

          <div>
            <div className="sig-mono" style={{ fontSize: '0.7rem', color: '#626C66', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
              Tracks
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: '#929A96' }}>
              <li><Link href="/jobs?category=Engineering%20%26%20Tech">Engineering &amp; Tech</Link></li>
              <li><Link href="/jobs?category=AI%20%26%20Data%20Science">AI &amp; Data Science</Link></li>
              <li><Link href="/jobs?category=Product%20%26%20Design">Product &amp; Design</Link></li>
              <li><Link href="/jobs?category=Growth%20%26%20Marketing">Growth &amp; Marketing</Link></li>
            </ul>
          </div>

          <div>
            <div className="sig-mono" style={{ fontSize: '0.7rem', color: '#626C66', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
              Access
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: '#929A96' }}>
              <li><Link href="/login">Sign in</Link></li>
              <li><Link href="/register">Create account</Link></li>
              <li><Link href="/saved-jobs">Saved Roles</Link></li>
            </ul>
          </div>
        </div>

        <div
          style={{
            paddingTop: '24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '0.8rem',
            color: '#626C66',
          }}
        >
          <span>© {currentYear} Skye Careers. All rights reserved.</span>
          <span className="sig-mono" style={{ fontSize: '0.72rem', color: '#929A96' }}>
            SKYE CAREERS · OPPORTUNITY INTELLIGENCE
          </span>
        </div>
      </div>
    </footer>
  );
}
