'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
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
  spreadRotate: number;
  stackRotate: number;
  stackOffsetX: string; // percentage pulling toward center stack (matches Figma pass deck)
  stackOffsetY: number;
  zIndex: number;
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
    spreadRotate: -3.5,
    stackRotate: -6,
    stackOffsetX: '142%',
    stackOffsetY: -10,
    zIndex: 40,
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
    spreadRotate: 3.8,
    stackRotate: 7,
    stackOffsetX: '48%',
    stackOffsetY: 6,
    zIndex: 30,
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
    spreadRotate: -2.6,
    stackRotate: 14,
    stackOffsetX: '-48%',
    stackOffsetY: 16,
    zIndex: 20,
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
    bg: '#EAE4D8',
    ink: '#151714',
    muted: '#4F544D',
    ctaBg: '#151714',
    ctaInk: '#FFFFFF',
    spreadRotate: 3.4,
    stackRotate: -12,
    stackOffsetX: '-142%',
    stackOffsetY: 24,
    zIndex: 10,
    icon: User,
  },
];

function SpreadCard({
  card,
  progress,
  isMobile,
}: {
  card: PromoCard;
  progress: MotionValue<number>;
  isMobile: boolean;
}) {
  const Icon = card.icon;

  // Desktop: starts tightly STACKED like Figma pass deck (progress 0) -> smoothly SPREADS outward (progress 1)
  const x = useTransform(progress, [0, 0.72], [card.stackOffsetX, '0%']);
  const y = useTransform(progress, [0, 0.72], [card.stackOffsetY, 0]);
  const rotate = useTransform(progress, [0, 0.72], [card.stackRotate, card.spreadRotate]);
  const scale = useTransform(progress, [0, 0.72], [0.94, 1]);

  return (
    <motion.div
      style={{
        position: 'relative',
        zIndex: card.zIndex,
        x: isMobile ? 0 : x,
        y: isMobile ? 0 : y,
        rotate: isMobile ? (card.id === 'resume' || card.id === 'swipe' ? -1.4 : 1.4) : rotate,
        scale: isMobile ? 1 : scale,
        willChange: 'transform',
      }}
      whileHover={{
        rotate: 0,
        y: -10,
        scale: 1.03,
        zIndex: 60,
        transition: { type: 'spring', stiffness: 280, damping: 22 },
      }}
    >
      <Link
        href={card.href}
        style={{
          backgroundColor: card.bg,
          color: card.ink,
          borderRadius: '22px',
          padding: '24px',
          minHeight: '328px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '20px',
          border: card.bg === '#FFFFFF' ? '1px solid #DFD9CC' : '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 22px 48px rgba(21, 23, 20, 0.14)',
          textDecoration: 'none',
          height: '100%',
        }}
      >
        {/* Top Row */}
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
              whiteSpace: 'nowrap',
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
                flexShrink: 0,
              }}
            >
              <ArrowUpRight size={14} />
            </span>
          </span>
        </div>

        {/* Main Copy */}
        <div>
          <h3
            style={{
              fontSize: '1.46rem',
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
              fontSize: '0.92rem',
              lineHeight: 1.55,
              color: card.muted,
            }}
          >
            {card.copy}
          </p>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '10px',
            borderTop:
              card.bg === '#5F5A54'
                ? '1px solid rgba(255,255,255,0.16)'
                : '1px solid rgba(21,23,20,0.08)',
          }}
        >
          <span className="sig-mono" style={{ fontSize: '0.7rem', fontWeight: 700, opacity: 0.72 }}>
            {card.eyebrow}
          </span>
          <Icon size={18} color={card.ink} />
        </div>
      </Link>
    </motion.div>
  );
}

export default function FeatureAdsShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 900);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Scroll drives the tight stacked pass deck -> fanned 4-card spread
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 88%', 'center 42%'],
  });

  return (
    <section
      ref={sectionRef}
      className="sig-paper-bg"
      style={{
        width: '100%',
        padding: '80px 0 88px',
        overflow: 'hidden',
        borderTop: '1px solid #DFD9CC',
        position: 'relative',
      }}
    >
      {/* Two-Tone Editorial Headline */}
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

      {/* Cards: Start stacked like the Figma reference -> spread smoothly on scroll */}
      <div
        style={{
          maxWidth: '1380px',
          margin: '0 auto',
          padding: '28px 24px 40px',
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, minmax(0, 1fr))',
          gap: '20px',
          alignItems: 'stretch',
        }}
      >
        {PROMO_CARDS.map((card) => (
          <SpreadCard
            key={card.id}
            card={card}
            progress={scrollYProgress}
            isMobile={isMobile}
          />
        ))}
      </div>

      {/* Floating Bottom Journey Pill Bar */}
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
            border: '1px solid #DFD9CC',
            boxShadow: '0 16px 38px rgba(21, 23, 20, 0.1)',
          }}
        >
          <span style={{ fontSize: '0.88rem', fontWeight: 500, color: '#3F443D' }}>
            Build your profile, tailor resumes &amp; track applications — free
          </span>
          <Link
            href="/profile"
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
            Open Portal <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
