'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  FileText,
  ScanSearch,
  Flame,
  User,
  Star,
} from 'lucide-react';

interface PromoCard {
  id: string;
  eyebrow: string;
  title: string;
  copy: string;
  cta: string;
  href: string;
  bg: string;
  ink: string;
  muted: string;
  ctaBg: string;
  ctaInk: string;
  tilt: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  stars?: boolean;
  badge?: string;
}

const PROMO_CARDS: PromoCard[] = [
  {
    id: 'resume',
    eyebrow: 'RESUME STUDIO',
    title: 'Create your resume.',
    copy: 'Pick from 3 ATS-proven templates or write Overleaf-style LaTeX code with live PDF preview. Tailor every version to the exact job and save it to your vault.',
    cta: 'Build Resume',
    href: '/resume',
    bg: '#FFFFFF',
    ink: '#151714',
    muted: '#4B504A',
    ctaBg: '#151714',
    ctaInk: '#FFFFFF',
    tilt: '-3.8deg',
    icon: FileText,
    stars: true,
  },
  {
    id: 'ats',
    eyebrow: 'ATS CHECKER',
    title: 'Want to check your ATS?',
    copy: 'Paste any job description or load a live role. See your exact match rate, missing keywords, formatting hygiene, and fix every gap in a single click.',
    cta: 'Check Score',
    href: '/ats',
    bg: '#5F5A54',
    ink: '#FFFFFF',
    muted: 'rgba(255,255,255,0.82)',
    ctaBg: '#FFFFFF',
    ctaInk: '#151714',
    tilt: '4.2deg',
    icon: ScanSearch,
  },
  {
    id: 'swipe',
    eyebrow: 'NEW FEATURE',
    title: 'Swipe, flip & quick apply.',
    copy: 'Discover jobs like a modern swipe deck. Flip any card for full details & match score, then swipe right to quick apply in one tap.',
    cta: 'Try Swipe',
    href: '/discover',
    bg: '#E2FC55',
    ink: '#151714',
    muted: '#323A1C',
    ctaBg: '#151714',
    ctaInk: '#E2FC55',
    tilt: '-2.8deg',
    icon: Flame,
    badge: 'NEW',
  },
  {
    id: 'profile',
    eyebrow: 'CAREER PORTAL',
    title: 'One profile. Every job.',
    copy: 'Store multiple resumes, pick a Boy or Girl avatar, set salary & remote goals, and track every application from Applied to Offer.',
    cta: 'Open Profile',
    href: '/profile',
    bg: '#EAE7DF',
    ink: '#151714',
    muted: '#4F544D',
    ctaBg: '#151714',
    ctaInk: '#FFFFFF',
    tilt: '3.6deg',
    icon: User,
  },
];

export default function FeatureAdsShowcase() {
  return (
    <section
      style={{
        width: '100%',
        backgroundColor: '#F5F4EF',
        padding: '76px 0 84px',
        overflow: 'hidden',
        borderTop: '1px solid #E5E7E1',
        position: 'relative',
      }}
    >
      {/* Two-Tone Editorial Headline (Reference Image 2: "Trusted by / +40 founders") */}
      <div
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '0 24px',
          marginBottom: '48px',
        }}
      >
        <h2
          style={{
            fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
            fontWeight: 700,
            letterSpacing: '-0.04em',
            lineHeight: 1.02,
            color: '#151714',
          }}
        >
          Built for
          <br />
          <span style={{ color: '#8A8C86' }}>faster hiring moves</span>
        </h2>
      </div>

      {/* Tilted Fanned Editorial Promo Cards ("ads type") */}
      <div
        style={{
          maxWidth: '1380px',
          margin: '0 auto',
          padding: '18px 24px 36px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '22px',
          alignItems: 'stretch',
        }}
      >
        {PROMO_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.id}
              href={card.href}
              style={{
                backgroundColor: card.bg,
                color: card.ink,
                borderRadius: '20px',
                padding: '24px',
                minHeight: '320px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '20px',
                border: card.bg === '#FFFFFF' ? '1px solid #E5E3DB' : '1px solid rgba(0,0,0,0.06)',
                boxShadow: '0 22px 48px rgba(21, 23, 20, 0.11)',
                transform: `rotate(${card.tilt})`,
                transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease',
                textDecoration: 'none',
                position: 'relative',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'rotate(0deg) translateY(-10px) scale(1.02)';
                e.currentTarget.style.boxShadow = '0 30px 64px rgba(21, 23, 20, 0.18)';
                e.currentTarget.style.zIndex = '15';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = `rotate(${card.tilt})`;
                e.currentTarget.style.boxShadow = '0 22px 48px rgba(21, 23, 20, 0.11)';
                e.currentTarget.style.zIndex = '1';
              }}
            >
              {/* Card Top Row: Stars / Icon + Circular Action Button */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  {card.stars ? (
                    <div style={{ display: 'inline-flex', gap: '2px' }} aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={14} fill="#F95715" color="#F95715" />
                      ))}
                    </div>
                  ) : (
                    <span
                      className="sig-mono"
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        letterSpacing: '0.06em',
                        padding: '4px 9px',
                        borderRadius: '999px',
                        backgroundColor:
                          card.id === 'swipe'
                            ? '#151714'
                            : card.id === 'ats'
                            ? 'rgba(255,255,255,0.16)'
                            : '#FFFFFF',
                        color: card.id === 'swipe' ? '#E2FC55' : card.ink,
                      }}
                    >
                      {card.badge || card.eyebrow}
                    </span>
                  )}
                </div>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    color: card.ink,
                  }}
                >
                  {card.cta}
                  <span
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: card.ctaBg,
                      color: card.ctaInk,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowUpRight size={14} />
                  </span>
                </span>
              </div>

              {/* Card Main Copy */}
              <div>
                <h3
                  style={{
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    lineHeight: 1.15,
                    letterSpacing: '-0.025em',
                    color: card.ink,
                    marginBottom: '12px',
                  }}
                >
                  {card.title}
                </h3>
                <p
                  style={{
                    fontSize: '0.94rem',
                    lineHeight: 1.55,
                    color: card.muted,
                  }}
                >
                  {card.copy}
                </p>
              </div>

              {/* Card Footer Icon */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: card.bg === '#5F5A54' ? '1px solid rgba(255,255,255,0.16)' : '1px solid rgba(21,23,20,0.08)' }}>
                <span className="sig-mono" style={{ fontSize: '0.7rem', fontWeight: 700, opacity: 0.72 }}>
                  {card.eyebrow}
                </span>
                <Icon size={18} color={card.ink} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Centered Floating Journey Pill Bar (Reference Image 2 Bottom Bar) */}
      <div style={{ display: 'flex', justifyContent: 'center', padding: '18px 20px 0' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px',
            padding: '8px 8px 8px 20px',
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E4E2DA',
            boxShadow: '0 16px 38px rgba(21, 23, 20, 0.1)',
          }}
        >
          <span style={{ fontSize: '0.88rem', fontWeight: 500, color: '#3F443D' }}>
            Explore the full 5-step career journey — free
          </span>
          <Link
            href="/journey"
            style={{
              padding: '10px 20px',
              borderRadius: '999px',
              backgroundColor: '#151714',
              color: '#E2FC55',
              fontSize: '0.78rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Start Journey <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
