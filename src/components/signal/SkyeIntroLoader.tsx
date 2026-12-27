'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import SignalLogo from './SignalLogo';
import { fetchJobFacets, fetchLiveJobs, prefetchJobs } from '@/lib/api';

const ENGLISH_HUB_LOCATIONS = [
  'India',
  'New York',
  'London',
  'United Kingdom',
  'Sydney',
  'Australia',
  'United States',
  'San Francisco',
];

const CORE_ROUTES = ['/jobs', '/discover', '/profile', '/resume', '/ats', '/applications', '/saved-jobs'];

interface SkyeIntroLoaderProps {
  onComplete: () => void;
}

const MAGNETIC_PATHS = [
  'M 40,70 Q 170,120 260,200',
  'M 480,60 Q 350,115 260,200',
  'M 20,230 Q 140,185 260,200',
  'M 500,240 Q 380,190 260,200',
  'M 90,360 Q 185,280 260,200',
  'M 430,360 Q 335,280 260,200',
];

export default function SkyeIntroLoader({ onComplete }: SkyeIntroLoaderProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<'magnetic' | 'lock' | 'arc' | 'done'>('magnetic');
  const [progress, setProgress] = useState(0);
  const [arcTarget, setArcTarget] = useState({ x: -420, y: -320 });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Warm up ALL homepage + listing data & core route bundles DURING the intro loader
    // so every page & job card opens instantaneously once the animation finishes!
    prefetchJobs(80);
    fetchJobFacets().catch(() => {});
    fetchLiveJobs({ locations: ENGLISH_HUB_LOCATIONS, limit: 80, sort: 'newest' }).catch(() => {});
    fetchLiveJobs({ locations: ['India'], limit: 20, sort: 'newest' }).catch(() => {});
    fetchLiveJobs({ locations: ['Sydney'], limit: 15, sort: 'newest' }).catch(() => {});
    fetchLiveJobs({ locations: ['London', 'United Kingdom'], limit: 15, sort: 'newest' }).catch(() => {});
    CORE_ROUTES.forEach((route) => {
      try {
        router.prefetch(route);
      } catch {
        // ignore prefetch errors
      }
    });

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('done');
      onComplete();
      return;
    }

    const containerLeft = Math.max(24, (window.innerWidth - 1320) / 2 + 24);
    const targetX = containerLeft + 92 - window.innerWidth / 2;
    const targetY = 32 - window.innerHeight / 2;
    setArcTarget({ x: targetX, y: targetY });

    const start = performance.now();
    const duration = 1650;
    let rafId = 0;
    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const lockTimer = setTimeout(() => setPhase('lock'), 1100);
    const arcTimer = setTimeout(() => setPhase('arc'), 1750);
    const doneTimer = setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 2550);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(lockTimer);
      clearTimeout(arcTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete, router]);

  if (phase === 'done') return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'arc' ? 0 : 1 }}
        transition={{ duration: 0.55, delay: phase === 'arc' ? 0.25 : 0, ease: 'easeInOut' }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 99999,
          backgroundColor: '#0B0D0E',
          backgroundImage:
            'radial-gradient(circle at 50% 46%, rgba(197, 255, 101, 0.11) 0%, rgba(11, 13, 14, 0) 56%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
        aria-label="Loading Skye Careers"
      >
        {/* Subtle Architectural Grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage: 'radial-gradient(circle at center, black 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(circle at center, black 30%, transparent 75%)',
            pointerEvents: 'none',
          }}
        />

        {/* Skip */}
        <button
          type="button"
          onClick={() => {
            setPhase('done');
            onComplete();
          }}
          style={{
            position: 'absolute',
            top: '22px',
            right: '24px',
            padding: '6px 14px',
            borderRadius: '999px',
            border: '1px solid rgba(255,255,255,0.14)',
            backgroundColor: 'rgba(21,25,26,0.8)',
            color: '#B6BDB6',
            fontSize: '0.8rem',
            fontWeight: 500,
            cursor: 'pointer',
            zIndex: 10,
          }}
        >
          Skip →
        </button>

        {/* Center Stage */}
        <div
          style={{
            position: 'relative',
            width: '520px',
            maxWidth: '92vw',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* SVG Magnetic Field Curves Converging to Center */}
          <svg
            viewBox="0 0 520 400"
            style={{
              position: 'absolute',
              width: '520px',
              height: '400px',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -56%)',
              pointerEvents: 'none',
              opacity: phase === 'arc' ? 0 : 1,
              transition: 'opacity 0.25s ease',
            }}
            aria-hidden="true"
          >
            <circle cx="260" cy="200" r="145" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 6" />
            <circle cx="260" cy="200" r="95" fill="none" stroke="rgba(197,255,101,0.16)" />

            {MAGNETIC_PATHS.map((d, idx) => (
              <motion.path
                key={idx}
                d={d}
                fill="none"
                stroke="#C5FF65"
                strokeWidth="1.6"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: [0, 0.45, 0],
                  pathOffset: [0, 0.55, 1],
                  opacity: [0, 0.9, 0],
                }}
                transition={{
                  duration: 1.05,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            ))}
          </svg>

          {/* Shockwave Ring on Lock */}
          {phase === 'lock' && (
            <motion.div
              initial={{ scale: 0.4, opacity: 0.75 }}
              animate={{ scale: 2.3, opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                border: '1.5px solid #C5FF65',
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Logo -> Ball-in-Basket Arc to Header */}
          <motion.div
            initial={{ scale: 0.78, opacity: 0, x: 0, y: 0 }}
            animate={
              phase === 'arc'
                ? {
                    x: [0, arcTarget.x * 0.42, arcTarget.x],
                    y: [0, arcTarget.y - 105, arcTarget.y],
                    scale: [1.3, 1.08, 0.95],
                    rotate: [0, -10, 0],
                    opacity: [1, 1, 0.92],
                  }
                : phase === 'lock'
                ? {
                    scale: [1.22, 1.34, 1.28],
                    opacity: 1,
                    x: 0,
                    y: 0,
                  }
                : {
                    scale: [0.8, 1.24],
                    opacity: 1,
                    x: 0,
                    y: 0,
                  }
            }
            transition={
              phase === 'arc'
                ? { duration: 0.74, ease: [0.32, 0.08, 0.24, 1] }
                : { duration: 0.55, ease: 'easeOut' }
            }
            style={{ position: 'relative', zIndex: 5 }}
          >
            <SignalLogo size="lg" variant="dark" />
          </motion.div>

          {/* Editorial Headline Reveal + Precision Progress Bar */}
          <motion.div
            animate={{
              opacity: phase === 'arc' ? 0 : 1,
              y: phase === 'arc' ? -10 : 0,
            }}
            transition={{ duration: 0.3 }}
            style={{
              marginTop: '28px',
              textAlign: 'center',
              width: '100%',
              maxWidth: '300px',
              pointerEvents: 'none',
            }}
          >
            <div style={{ overflow: 'hidden' }}>
              <motion.div
                initial={{ y: 28, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="sig-editorial"
                style={{
                  fontSize: 'clamp(1.75rem, 3.4vw, 2.35rem)',
                  fontWeight: 500,
                  color: '#F5F5F0',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                }}
              >
                Find your <em style={{ fontStyle: 'italic', color: '#C5FF65' }}>signal.</em>
              </motion.div>
            </div>

            {/* Precision Progress Bar + Counter */}
            <div style={{ marginTop: '18px' }}>
              <div
                style={{
                  width: '100%',
                  height: '2px',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${progress}%`,
                    height: '100%',
                    backgroundColor: '#C5FF65',
                    transition: 'width 0.08s linear',
                  }}
                />
              </div>
              <div
                className="sig-mono"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '8px',
                  fontSize: '0.7rem',
                  color: '#737B75',
                  letterSpacing: '0.06em',
                }}
              >
                <span>SKYE CAREERS</span>
                <span style={{ color: '#C5FF65' }}>{progress}%</span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
