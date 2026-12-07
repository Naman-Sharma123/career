'use client';

import React, { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SignupForm from '@/components/authentations/SignupForm';
import SignalLogo from '@/components/signal/SignalLogo';

function RegisterContent() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF' }}>
      <Header />
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 24px 80px',
        }}
      >
        <div
          className="sig-two-col"
          style={{
            width: '100%',
            maxWidth: '940px',
            display: 'grid',
            gridTemplateColumns: '1fr 430px',
            gap: '28px',
            alignItems: 'stretch',
          }}
        >
          <div
            className="sig-hide-mobile"
            style={{
              backgroundColor: '#111416',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px',
              padding: '36px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '480px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div>
              <SignalLogo size="lg" showTagline />
              <h2
                className="sig-editorial"
                style={{
                  fontSize: '2.25rem',
                  fontWeight: 500,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.12,
                  marginTop: '28px',
                  marginBottom: '12px',
                  color: '#F3F5F1',
                }}
              >
                Build your <em style={{ fontStyle: 'italic', color: '#C5FF65' }}>signal</em> profile.
              </h2>
              <p style={{ fontSize: '0.92rem', color: '#929A96', lineHeight: 1.6, maxWidth: '380px' }}>
                Save roles across Engineering, AI, Product, and Remote tracks, and pick up right where you left off.
              </p>
            </div>

            <svg
              viewBox="0 0 260 260"
              style={{
                position: 'absolute',
                right: '-50px',
                bottom: '-50px',
                width: '260px',
                height: '260px',
                pointerEvents: 'none',
                opacity: 0.55,
              }}
              aria-hidden="true"
            >
              <circle cx="130" cy="130" r="110" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
              <circle cx="130" cy="130" r="76" fill="none" stroke="rgba(197,255,101,0.22)" />
              <circle cx="130" cy="130" r="42" fill="none" stroke="rgba(197,255,101,0.38)" />
              <circle cx="130" cy="130" r="5" fill="#C5FF65" />
            </svg>

            <div className="sig-mono" style={{ fontSize: '0.72rem', color: '#626C66', position: 'relative', zIndex: 1 }}>
              SKYE CAREERS · OPPORTUNITY INTELLIGENCE
            </div>
          </div>

          <SignupForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: '#0B0D0E' }} />}>
      <RegisterContent />
    </Suspense>
  );
}
