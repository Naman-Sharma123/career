'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import FresherJobsSection, { FresherJob } from './homepage/FresherJobsSection';
import { OPPORTUNITIES } from '@/lib/data';
import {
  applyBoard,
  countByKind,
  emptyState,
  inr,
} from '@/lib/board';
import type {
  BoardState,
  Kind,
  Opportunity,
} from '@/lib/types';

interface VibrantHomepageProps {
  onReplayIntro: () => void;
  showNavbar?: boolean;
}

export default function VibrantHomepage({ onReplayIntro, showNavbar = true }: VibrantHomepageProps) {
  const router = useRouter();
  const [showOpportunityModal, setShowOpportunityModal] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [modalFilterKind, setModalFilterKind] = useState<Kind | 'all'>('all');
  const [state, setState] = useState<BoardState>({
    ...emptyState,
    saved: [],
  });

  const filteredOpportunities = useMemo(() => {
    return applyBoard(OPPORTUNITIES, {
      ...state,
      kind: modalFilterKind !== 'all' ? modalFilterKind : state.kind,
    });
  }, [state, modalFilterKind]);

  const counts = useMemo(() => countByKind(OPPORTUNITIES), []);

  const openListings = (kind: Kind | 'all' = 'all') => {
    setModalFilterKind(kind);
    setShowOpportunityModal(true);
  };

  const openDetail = (opp: Opportunity) => {
    setSelectedOpportunity(opp);
    setShowOpportunityModal(true);
  };

  const handleSelectFresherJob = (job: FresherJob) => {
    const opp: Opportunity = {
      id: job.id,
      kind: 'job',
      title: job.title,
      org: job.org,
      initials: job.org.slice(0, 2).toUpperCase(),
      city: job.location,
      mode: job.location.toLowerCase() === 'remote' ? 'Remote' : 'Hybrid',
      exp: 'none',
      pay: Math.round((parseInt(job.salary.replace(/[^\d]/g, ''), 10) || 274000) / 12),
      payUnit: 'month',
      skills: job.skills,
      closes: '2026-10-30',
      posted: '2026-09-18',
      applicants: job.applicants,
    };
    setSelectedOpportunity(opp);
    setShowOpportunityModal(true);
  };

  // Tech Career Platform Logo
  const TechCareerLogo = ({ color = '#ff7700', text = 'SKYE CAREERS' }: { color?: string; text?: string }) => (
    <div
      onClick={() => router.push('/jobs')}
      style={{ display: 'flex', alignItems: 'center', gap: '9px', userSelect: 'none', cursor: 'pointer' }}
    >
      <div
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #ff7700 0%, #ea580c 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(255, 119, 0, 0.35)',
          color: '#ffffff',
          fontWeight: 900,
          fontSize: '0.95rem',
        }}
      >
        ⚡
      </div>
      <span
        style={{
          fontWeight: 800,
          fontSize: '1.15rem',
          letterSpacing: '-0.03em',
          color: '#0f172a',
        }}
      >
        {text}
      </span>
    </div>
  );

  const QiwiLogo = TechCareerLogo;

  // Modern Tag Helper
  const PixelBadge = ({ text = 'TECH' }: { text?: string }) => (
    <div
      style={{
        background: 'rgba(255, 255, 255, 0.22)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 255, 255, 0.35)',
        borderRadius: '8px',
        padding: '3px 9px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontFamily: 'ui-monospace, SFMono-Regular, monospace',
        fontSize: '0.75rem',
        color: '#ffffff',
        letterSpacing: '0.04em',
      }}
    >
      [{text}]
    </div>
  );

  const PixelQBadge = () => <PixelBadge text="CAREER" />;

  /* ─────────────────────────────────────────────────────────────
     CARD 1: Left Purple Card (Elite Tech Roles • ₹50+ LPA)
     ───────────────────────────────────────────────────────────── */
  const CardPurple = () => (
    <div
      style={{
        width: '330px',
        height: '346px',
        background: 'linear-gradient(145deg, #6366f1 0%, #4f46e5 50%, #4338ca 100%)',
        borderRadius: '26px',
        padding: '22px 20px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        boxShadow: '0 20px 45px -12px rgba(79, 70, 229, 0.35), 0 4px 16px rgba(15, 23, 42, 0.06), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.22)',
        overflow: 'hidden',
        userSelect: 'none',
        transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 26px 50px -12px rgba(79, 70, 229, 0.45), 0 6px 20px rgba(15, 23, 42, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.4)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 20px 45px -12px rgba(79, 70, 229, 0.35), 0 4px 16px rgba(15, 23, 42, 0.06), inset 0 1px 1px rgba(255, 255, 255, 0.3)';
      }}
    >
      {/* Decorative ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '180px',
          height: '180px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top stickers */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.4rem' }}>💎</span>
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              borderRadius: '999px',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              padding: '4px 12px',
              fontSize: '0.72rem',
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: '0.04em',
            }}
          >
            TOP TIER TECH
          </div>
        </div>
        <div
          style={{
            background: 'linear-gradient(135deg, #fef08a 0%, #fde047 100%)',
            border: '1px solid rgba(234, 179, 8, 0.4)',
            borderRadius: '999px',
            padding: '4px 10px',
            fontSize: '0.72rem',
            fontWeight: 800,
            color: '#854d0e',
            boxShadow: '0 2px 8px rgba(234, 179, 8, 0.25)',
          }}
        >
          ₹50+ LPA
        </div>
      </div>

      {/* Center Highlighted Tech Role Card */}
      <div
        onClick={() => router.push('/jobs/job-2')}
        style={{
          background: '#ffffff',
          borderRadius: '18px',
          border: '1px solid rgba(255, 255, 255, 0.9)',
          padding: '16px',
          boxShadow: '0 12px 28px -6px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04)',
          cursor: 'pointer',
          transition: 'transform 0.18s ease, box-shadow 0.18s ease',
          position: 'relative',
          zIndex: 1,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 16px 32px -6px rgba(15, 23, 42, 0.18)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 12px 28px -6px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04)';
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '7px',
                background: '#0052CC',
                color: '#ffffff',
                fontWeight: 900,
                fontSize: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(0, 82, 204, 0.3)',
              }}
            >
              A
            </div>
            <span style={{ fontWeight: 800, fontSize: '0.86rem', color: '#0f172a' }}>Atlassian</span>
          </div>
          <span
            style={{
              background: '#ecfdf5',
              color: '#059669',
              fontSize: '0.65rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '999px',
              border: '1px solid #a7f3d0',
            }}
          >
            100% REMOTE
          </span>
        </div>

        <h4 style={{ margin: '0 0 6px 0', fontSize: '0.92rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.3 }}>
          Staff Distributed Systems Engineer
        </h4>

        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#ea580c', marginBottom: '10px' }}>
          ₹48,00,000 - ₹65,00,000 / yr
        </div>

        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
          {['Go', 'Kafka', 'K8s', 'Distributed Systems'].map((tech) => (
            <span
              key={tech}
              style={{
                fontSize: '0.62rem',
                fontWeight: 700,
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                padding: '2px 7px',
                borderRadius: '6px',
                color: '#334155',
              }}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom CTA / Metric */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34d399', display: 'inline-block', boxShadow: '0 0 8px #34d399' }} />
            240+ PLACED THIS MONTH
          </div>
          <div style={{ fontSize: '0.64rem', color: 'rgba(255, 255, 255, 0.75)', fontWeight: 500, marginTop: '2px' }}>
            Frontier AI & Cloud Infra
          </div>
        </div>

        <button
          onClick={() => router.push('/jobs')}
          style={{
            background: '#ffffff',
            color: '#4338ca',
            border: 'none',
            borderRadius: '10px',
            padding: '7px 14px',
            fontSize: '0.75rem',
            fontWeight: 800,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            transition: 'all 0.18s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f8fafc';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          View Roles →
        </button>
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     CARD 2: Center Main Hero Card (Tech Companies & Jobs)
     ───────────────────────────────────────────────────────────── */
  const CardHero = () => (
    <div
      style={{
        width: '740px',
        height: '346px',
        background: '#ffffff',
        borderRadius: '26px',
        padding: '20px 24px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        boxShadow: '0 20px 45px -12px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.02)',
        border: '1px solid rgba(226, 232, 240, 0.85)',
        overflow: 'hidden',
        transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 25px 50px -12px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(15, 23, 42, 0.04)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 20px 45px -12px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.02)';
      }}
    >
      {/* Top Navbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          gap: '20px',
        }}
      >
        <div style={{ flexShrink: 0 }}>
          <TechCareerLogo color="#ff7700" text="SKYE CAREERS" />
        </div>

        {/* English Nav links */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.76rem',
            fontWeight: 700,
            color: '#475569',
            flexShrink: 0,
          }}
        >
          <span style={{ cursor: 'pointer', transition: 'color 0.15s ease' }} onMouseEnter={(e) => (e.currentTarget.style.color = '#ff7700')} onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')} onClick={() => router.push('/jobs?category=Engineering%20%26%20Tech')}>Engineering</span>
          <span style={{ cursor: 'pointer', transition: 'color 0.15s ease' }} onMouseEnter={(e) => (e.currentTarget.style.color = '#ff7700')} onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')} onClick={() => router.push('/jobs?category=AI%20%26%20Data%20Science')}>AI & Data</span>
          <span style={{ cursor: 'pointer', transition: 'color 0.15s ease' }} onMouseEnter={(e) => (e.currentTarget.style.color = '#ff7700')} onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')} onClick={() => router.push('/jobs?category=Product%20%26%20Design')}>Product</span>
          <span style={{ cursor: 'pointer', transition: 'color 0.15s ease' }} onMouseEnter={(e) => (e.currentTarget.style.color = '#ff7700')} onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')} onClick={() => router.push('/internships')}>Freshers</span>
          <span style={{ cursor: 'pointer', transition: 'color 0.15s ease' }} onMouseEnter={(e) => (e.currentTarget.style.color = '#ff7700')} onMouseLeave={(e) => (e.currentTarget.style.color = '#475569')} onClick={() => router.push('/jobs')}>Remote</span>
        </div>

        {/* Action button with explicit gap & no-wrap */}
        <button
          type="button"
          onClick={() => router.push('/jobs')}
          style={{
            background: 'linear-gradient(135deg, #ff7700 0%, #ea580c 100%)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '999px',
            padding: '6px 14px',
            fontWeight: 800,
            fontSize: '0.75rem',
            cursor: 'pointer',
            boxShadow: '0 3px 10px rgba(255, 119, 0, 0.28)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            whiteSpace: 'nowrap',
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            marginLeft: '14px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(255, 119, 0, 0.35)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 3px 10px rgba(255, 119, 0, 0.28)';
          }}
        >
          <span>Explore 500+ Jobs</span>
          <span>→</span>
        </button>
      </div>

      {/* Body: Left Headline & Subtext + Right Live Tech Job Stack */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '100%',
          gap: '20px',
          marginTop: '8px',
        }}
      >
        {/* Left Column Text */}
        <div
          style={{
            maxWidth: '315px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            zIndex: 2,
          }}
        >
          <div style={{ display: 'inline-flex', alignSelf: 'flex-start' }}>
            <span
              style={{
                background: '#fff7ed',
                color: '#ea580c',
                border: '1px solid #ffedd5',
                padding: '3px 10px',
                borderRadius: '999px',
                fontSize: '0.68rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              🚀 1,200+ TECH OPENINGS
            </span>
          </div>

          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              color: '#0f172a',
              textTransform: 'uppercase',
              margin: 0,
            }}
          >
            HIRE & GET HIRED AT TOP TECH FIRMS
          </h1>

          <p
            style={{
              fontSize: '0.74rem',
              lineHeight: 1.45,
              color: '#64748b',
              fontWeight: 500,
              margin: 0,
            }}
          >
            Direct applications to leading tech companies & unicorns. Verified compensation, remote flexibility, and zero ghosting.
          </p>

          {/* Hiring company tags */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.66rem', fontWeight: 700, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#334155', padding: '2px 8px', borderRadius: '6px' }}>
              Google • 42 Roles
            </span>
            <span style={{ fontSize: '0.66rem', fontWeight: 700, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#334155', padding: '2px 8px', borderRadius: '6px' }}>
              Stripe • 19 Roles
            </span>
            <span style={{ fontSize: '0.66rem', fontWeight: 700, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#334155', padding: '2px 8px', borderRadius: '6px' }}>
              OpenAI • 14 Roles
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '2px' }}>
            <button
              onClick={() => router.push('/jobs')}
              style={{
                background: 'linear-gradient(135deg, #ff7700 0%, #ea580c 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '8px 18px',
                fontWeight: 800,
                fontSize: '0.78rem',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(255, 119, 0, 0.28)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              Browse Jobs ↗
            </button>
            <button
              onClick={() => router.push('/jobs?category=Engineering%20%26%20Tech')}
              style={{
                background: '#ffffff',
                color: '#334155',
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                padding: '8px 14px',
                fontWeight: 800,
                fontSize: '0.78rem',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.borderColor = '#94a3b8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#ffffff';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
            >
              Top Companies
            </button>
          </div>
        </div>

        {/* Right Column: Stacked Live Tech Job Cards */}
        <div
          style={{
            flex: 1,
            height: '255px',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '12px',
          }}
        >
          {/* Card 1: Google Senior Frontend Architect */}
          <div
            onClick={() => router.push('/jobs/job-1')}
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '14px 16px',
              boxShadow: '0 6px 18px rgba(15, 23, 42, 0.04)',
              cursor: 'pointer',
              transition: 'all 0.18s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 10px 24px -4px rgba(15, 23, 42, 0.1)';
              e.currentTarget.style.borderColor = '#93c5fd';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(15, 23, 42, 0.04)';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    background: 'linear-gradient(135deg, #4285F4 0%, #34A853 100%)',
                    color: '#ffffff',
                    fontWeight: 900,
                    fontSize: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  G
                </div>
                <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#0f172a' }}>Google Cloud</span>
              </div>
              <span
                style={{
                  background: '#ecfdf5',
                  color: '#059669',
                  border: '1px solid #a7f3d0',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontSize: '0.62rem',
                  fontWeight: 800,
                }}
              >
                HIRING NOW
              </span>
            </div>

            <h4 style={{ margin: '0 0 4px 0', fontSize: '0.88rem', fontWeight: 800, color: '#0f172a' }}>
              Senior Frontend Architect
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#ea580c' }}>
                ₹32,00,000 - ₹45,00,000 / yr
              </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#64748b' }}>
                Hybrid • Bengaluru
              </span>
            </div>
          </div>

          {/* Card 2: Stripe Staff Distributed Systems */}
          <div
            onClick={() => router.push('/jobs/job-2')}
            style={{
              background: '#f8fafc',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '14px 16px',
              boxShadow: '0 6px 18px rgba(15, 23, 42, 0.03)',
              cursor: 'pointer',
              transition: 'all 0.18s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 10px 24px -4px rgba(15, 23, 42, 0.1)';
              e.currentTarget.style.borderColor = '#c7d2fe';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(15, 23, 42, 0.03)';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    background: '#635BFF',
                    color: '#ffffff',
                    fontWeight: 900,
                    fontSize: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  S
                </div>
                <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#0f172a' }}>Stripe</span>
              </div>
              <span
                style={{
                  background: '#fef3c7',
                  color: '#b45309',
                  border: '1px solid #fde68a',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontSize: '0.62rem',
                  fontWeight: 800,
                }}
              >
                🔥 TOP 1% PAY
              </span>
            </div>

            <h4 style={{ margin: '0 0 4px 0', fontSize: '0.88rem', fontWeight: 800, color: '#0f172a' }}>
              Staff Distributed Systems Engineer
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#ea580c' }}>
                ₹48,00,000 - ₹65,00,000 / yr
              </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#64748b' }}>
                100% Remote
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     CARD 3: Right Tech Giants Spotlight Card
     ───────────────────────────────────────────────────────────── */
  const CardOutline = () => (
    <div
      style={{
        width: '330px',
        height: '346px',
        background: '#ffffff',
        borderRadius: '26px',
        padding: '20px 22px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        boxShadow: '0 20px 45px -12px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.02)',
        border: '1px solid rgba(226, 232, 240, 0.85)',
        overflow: 'hidden',
        userSelect: 'none',
        transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 25px 50px -12px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(15, 23, 42, 0.04)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 20px 45px -12px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.02)';
      }}
    >
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '1.1rem' }}>⭐</span>
          <span style={{ fontWeight: 800, fontSize: '0.78rem', color: '#0f172a', letterSpacing: '0.02em' }}>
            TOP TECH LEADERS
          </span>
        </div>
        <span
          style={{
            background: '#ecfdf5',
            color: '#059669',
            border: '1px solid #a7f3d0',
            borderRadius: '999px',
            fontSize: '0.62rem',
            fontWeight: 800,
            padding: '2px 8px',
          }}
        >
          ACTIVE NOW
        </span>
      </div>

      {/* Bold Modern Title */}
      <div>
        <div
          style={{
            fontSize: '2rem',
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: '-0.03em',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          TECH GIANTS
        </div>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', marginTop: '4px' }}>
          Direct hiring for SDE, AI & Product roles
        </div>
      </div>

      {/* 4 Company Spotlight Rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
        {[
          { name: 'Google', roles: '38 Openings', pay: '₹35 - ₹65 LPA', color: '#4285F4', initial: 'G' },
          { name: 'Microsoft', roles: '52 Openings', pay: '₹30 - ₹55 LPA', color: '#00A4EF', initial: 'M' },
          { name: 'Stripe', roles: '19 Openings', pay: '₹45 - ₹75 LPA', color: '#635BFF', initial: 'S' },
          { name: 'OpenAI', roles: '14 Openings', pay: '₹50 - ₹90 LPA', color: '#10A37F', initial: 'O' },
        ].map((co) => (
          <div
            key={co.name}
            onClick={() => router.push('/jobs')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '7px 10px',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateX(3px)';
              e.currentTarget.style.background = '#f1f5f9';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateX(0)';
              e.currentTarget.style.background = '#f8fafc';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '6px',
                  background: co.color,
                  color: '#ffffff',
                  fontWeight: 900,
                  fontSize: '0.7rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {co.initial}
              </div>
              <span style={{ fontWeight: 800, fontSize: '0.8rem', color: '#0f172a' }}>{co.name}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#ea580c' }}>{co.pay}</div>
              <div style={{ fontSize: '0.62rem', fontWeight: 500, color: '#64748b' }}>{co.roles}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <button
        onClick={() => router.push('/jobs')}
        style={{
          width: '100%',
          background: 'linear-gradient(135deg, #ff7700 0%, #ea580c 100%)',
          color: '#ffffff',
          border: 'none',
          borderRadius: '10px',
          padding: '9px',
          fontSize: '0.76rem',
          fontWeight: 800,
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(255, 119, 0, 0.25)',
          transition: 'all 0.15s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 6px 16px rgba(255, 119, 0, 0.35)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 119, 0, 0.25)';
        }}
      >
        View All 150+ Tech Companies →
      </button>
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     CARD 4: Bottom Left Composite Card (Tech Hubs + 4 Featured Jobs)
     ───────────────────────────────────────────────────────────── */
  const CardVacanciesComposite = () => (
    <div
      style={{
        width: '710px',
        height: '346px',
        background: '#ffffff',
        borderRadius: '26px',
        padding: '16px',
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: '235px 1fr',
        gap: '14px',
        flexShrink: 0,
        boxShadow: '0 20px 45px -12px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.02)',
        border: '1px solid rgba(226, 232, 240, 0.85)',
        overflow: 'hidden',
        transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 25px 50px -12px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(15, 23, 42, 0.04)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 20px 45px -12px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.02)';
      }}
    >
      {/* Left Column: Modern Blue Promo Block */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
        }}
      >
        {/* Blue graphic container */}
        <div
          style={{
            height: '175px',
            background: 'linear-gradient(145deg, #1d4ed8 0%, #2563eb 55%, #38bdf8 100%)',
            borderRadius: '18px',
            padding: '14px',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 10px 24px -6px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
            overflow: 'hidden',
          }}
        >
          {/* Subtle interior glow */}
          <div
            style={{
              position: 'absolute',
              top: '-30px',
              right: '-30px',
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255, 255, 255, 0.2) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Top tag */}
          <div
            style={{
              alignSelf: 'flex-start',
              background: 'rgba(255, 255, 255, 0.22)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              padding: '3px 9px',
              borderRadius: '999px',
              fontSize: '0.68rem',
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: '0.04em',
            }}
          >
            #TECH_CAREERS
          </div>

          {/* Floating badges */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px', position: 'relative', zIndex: 1 }}>
            <PixelBadge text="CAREER" />
            <span style={{ fontSize: '1.6rem', filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.25))' }}>🚀</span>
            <span style={{ fontSize: '1.6rem', filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.25))' }}>🏆</span>
          </div>
        </div>

        {/* Text bottom */}
        <div style={{ padding: '8px 4px 4px 4px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <h4
            style={{
              fontSize: '0.96rem',
              fontWeight: 900,
              textTransform: 'uppercase',
              color: '#0f172a',
              letterSpacing: '-0.02em',
              margin: 0,
            }}
          >
            FAST-TRACK TECH HIRING
          </h4>
          <p
            style={{
              fontSize: '0.68rem',
              lineHeight: 1.4,
              color: '#64748b',
              margin: 0,
            }}
          >
            Direct recruiter connect with engineering leaders at high-growth tech companies.
          </p>
          <div style={{ display: 'flex', gap: '5px', marginTop: '3px', flexWrap: 'wrap' }}>
            {['Bengaluru', 'Remote', 'Hyderabad'].map((loc) => (
              <span
                key={loc}
                style={{
                  fontSize: '0.62rem',
                  border: '1px solid #e2e8f0',
                  padding: '2px 7px',
                  borderRadius: '999px',
                  fontWeight: 700,
                  color: '#475569',
                  background: '#f8fafc',
                }}
              >
                {loc}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: 2x2 Grid of Featured Tech Vacancies */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: '10px',
          height: '100%',
        }}
      >
        {/* Tile 1: Razorpay Senior Backend */}
        <div
          onClick={() => router.push('/jobs/job-1')}
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#ffffff',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
            transition: 'all 0.18s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 20px -4px rgba(15, 23, 42, 0.1)';
            e.currentTarget.style.borderColor = '#93c5fd';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(15, 23, 42, 0.03)';
            e.currentTarget.style.borderColor = '#e2e8f0';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '20px', height: '20px', borderRadius: '5px', background: '#0c2340', color: '#fff', fontSize: '0.65rem', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>R</div>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#0c2340' }}>Razorpay</span>
            </div>
            <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#059669', background: '#ecfdf5', padding: '2px 7px', borderRadius: '999px', border: '1px solid #a7f3d0' }}>Hybrid</span>
          </div>
          <div>
            <h5 style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', lineHeight: 1.25 }}>
              Senior Backend Engineer (Go / Distributed)
            </h5>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ea580c' }}>₹28 - ₹42 LPA</div>
          </div>
        </div>

        {/* Tile 2: Swiggy Mobile Lead */}
        <div
          onClick={() => router.push('/jobs/job-4')}
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#ffffff',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
            transition: 'all 0.18s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 20px -4px rgba(15, 23, 42, 0.1)';
            e.currentTarget.style.borderColor = '#fed7aa';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(15, 23, 42, 0.03)';
            e.currentTarget.style.borderColor = '#e2e8f0';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '20px', height: '20px', borderRadius: '5px', background: '#FC8019', color: '#fff', fontSize: '0.65rem', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>S</div>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#FC8019' }}>Swiggy</span>
            </div>
            <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#0284c7', background: '#f0f9ff', padding: '2px 7px', borderRadius: '999px', border: '1px solid #bae6fd' }}>Remote</span>
          </div>
          <div>
            <h5 style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', lineHeight: 1.25 }}>
              Staff Mobile Architect (iOS & Android)
            </h5>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ea580c' }}>₹36 - ₹52 LPA</div>
          </div>
        </div>

        {/* Tile 3: Amazon AWS Cloud Infra */}
        <div
          onClick={() => router.push('/jobs/job-3')}
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#ffffff',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
            transition: 'all 0.18s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 20px -4px rgba(15, 23, 42, 0.1)';
            e.currentTarget.style.borderColor = '#ddd6fe';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(15, 23, 42, 0.03)';
            e.currentTarget.style.borderColor = '#e2e8f0';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '20px', height: '20px', borderRadius: '5px', background: '#FF9900', color: '#000', fontSize: '0.65rem', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>A</div>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#0f172a' }}>Amazon AWS</span>
            </div>
            <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#7c3aed', background: '#f5f3ff', padding: '2px 7px', borderRadius: '999px', border: '1px solid #ddd6fe' }}>Hyderabad</span>
          </div>
          <div>
            <h5 style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', lineHeight: 1.25 }}>
              Senior DevOps & Kubernetes Architect
            </h5>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ea580c' }}>₹40 - ₹60 LPA</div>
          </div>
        </div>

        {/* Tile 4: Solid Gradient 450+ Tech Vacancies */}
        <div
          onClick={() => router.push('/jobs')}
          style={{
            background: 'linear-gradient(135deg, #ff7700 0%, #ea580c 100%)',
            borderRadius: '16px',
            border: 'none',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 20px -4px rgba(255, 119, 0, 0.35)',
            transition: 'all 0.18s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.02)';
            e.currentTarget.style.boxShadow = '0 12px 24px -4px rgba(255, 119, 0, 0.45)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 8px 20px -4px rgba(255, 119, 0, 0.35)';
          }}
        >
          <span
            style={{
              color: '#ffffff',
              fontSize: '0.88rem',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '-0.01em',
              textAlign: 'center',
            }}
          >
            450+ TECH JOBS ↗
          </span>
          <span style={{ color: 'rgba(255,255,255,0.92)', fontSize: '0.68rem', fontWeight: 700, marginTop: '3px' }}>
            Google, Stripe & 120+ more
          </span>
        </div>
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     CARD 5: Bottom Right Orange Hero Card (150+ Tech Companies)
     ───────────────────────────────────────────────────────────── */
  const CardOrangeHero = () => (
    <div
      style={{
        width: '690px',
        height: '346px',
        background: 'linear-gradient(145deg, #ff6b00 0%, #ff8533 50%, #ea580c 100%)',
        borderRadius: '26px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        boxShadow: '0 20px 45px -12px rgba(234, 88, 12, 0.35), 0 4px 16px rgba(15, 23, 42, 0.06), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
        border: '1px solid rgba(255, 255, 255, 0.25)',
        overflow: 'hidden',
        userSelect: 'none',
        transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 26px 50px -12px rgba(234, 88, 12, 0.45), 0 6px 20px rgba(15, 23, 42, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.4)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 20px 45px -12px rgba(234, 88, 12, 0.35), 0 4px 16px rgba(15, 23, 42, 0.06), inset 0 1px 1px rgba(255, 255, 255, 0.35)';
      }}
    >
      {/* Top White Strip Bar */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
        }}
      >
        <TechCareerLogo color="#ff7700" text="SKYE CAREERS" />
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.78rem', fontWeight: 800, color: '#334155' }}>
          <span>TECH TALENT NETWORK</span>
          <span style={{ color: '#ea580c' }}>● 100% VERIFIED SALARIES</span>
        </div>
      </div>

      {/* Main Bold Text in Orange Body */}
      <div
        style={{
          padding: '0 28px 20px 28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          height: '100%',
          position: 'relative',
          gap: '12px',
        }}
      >
        <h2
          style={{
            fontSize: '1.95rem',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            color: '#ffffff',
            textTransform: 'uppercase',
            margin: 0,
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
          }}
        >
          JOIN 150+ WORLD-CLASS
          <br />
          TECH COMPANIES
          <br />
          HIRING RIGHT NOW
        </h2>

        {/* Company Pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['Google', 'Microsoft', 'Stripe', 'OpenAI', 'Meta', 'Amazon', 'Atlassian', 'Uber'].map((company) => (
            <span
              key={company}
              onClick={() => router.push('/jobs')}
              style={{
                background: '#ffffff',
                color: '#0f172a',
                border: 'none',
                borderRadius: '8px',
                padding: '5px 12px',
                fontWeight: 800,
                fontSize: '0.75rem',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 14px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
              }}
            >
              {company}
            </span>
          ))}
        </div>

        {/* Freshers & Entry Level Callout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '2px' }}>
          <span
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#ffffff',
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '0.72rem',
              fontWeight: 800,
            }}
          >
            🎓 FRESHERS & SDE-1
          </span>
          <span style={{ color: '#ffffff', fontSize: '0.78rem', fontWeight: 700 }}>
            ₹18 - ₹32 LPA starting packages with high-touch mentorship
          </span>
        </div>

        {/* Modern Clean CTA button in bottom right */}
        <button
          onClick={() => router.push('/jobs')}
          style={{
            position: 'absolute',
            bottom: '22px',
            right: '24px',
            fontSize: '0.82rem',
            padding: '9px 18px',
            cursor: 'pointer',
            fontWeight: 800,
            background: '#ffffff',
            color: '#ea580c',
            border: 'none',
            borderRadius: '12px',
            boxShadow: '0 6px 18px rgba(0, 0, 0, 0.15)',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 10px 24px rgba(0, 0, 0, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 6px 18px rgba(0, 0, 0, 0.15)';
          }}
        >
          EXPLORE TECH JOBS ↗
        </button>
      </div>
    </div>
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        backgroundImage: `
          radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.16) 0%, rgba(99, 102, 241, 0.08) 35%, transparent 70%),
          radial-gradient(circle at 85% 30%, rgba(255, 119, 0, 0.05) 0%, transparent 45%),
          radial-gradient(circle at 15% 65%, rgba(59, 130, 246, 0.06) 0%, transparent 45%)
        `,
        backgroundSize: '100% 100%, 100% 100%, 100% 100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        paddingTop: '88px',
      }}
    >
      {/* ── FLOATING PILL NAVBAR WITH SKYE BIOSCIENCE BRANDING ── */}
      {showNavbar && (
        <Header
          onOpenJobs={(category) => {
            if (category && category !== 'all') {
              router.push(`/jobs?category=${encodeURIComponent(category)}`);
            } else {
              router.push('/jobs');
            }
          }}
          onOpenInternships={(category) => {
            if (category && category !== 'all') {
              router.push(`/internships?category=${encodeURIComponent(category)}`);
            } else {
              router.push('/internships');
            }
          }}
          onOpenSearch={(q) => router.push(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs')}
        />
      )}

      {/* ── MAIN CONTENT WITH CAROUSEL TRACKS ── */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '24px 0',
          gap: '24px',
          overflowX: 'hidden',
        }}
      >
        {/* ── ROW 1 TRACK: Continuous Motion Moving Towards Left ── */}
        <div
          style={{
            overflow: 'hidden',
            width: '100%',
            position: 'relative',
            maskImage: 'linear-gradient(to right, transparent, black 4%, black 96%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 4%, black 96%, transparent)',
          }}
        >
          <div
            className="marquee-track-top"
            style={{
              gap: '28px',
            }}
          >
            {/* Half 1 */}
            <CardPurple />
            <CardHero />
            <CardOutline />
            <CardPurple />
            <CardHero />
            <CardOutline />
            <CardPurple />
            <CardHero />
            <CardOutline />

            {/* Half 2 (Exact duplicate for 50% translation seamless infinite loop) */}
            <CardPurple />
            <CardHero />
            <CardOutline />
            <CardPurple />
            <CardHero />
            <CardOutline />
            <CardPurple />
            <CardHero />
            <CardOutline />
          </div>
        </div>

        {/* ── ROW 2 TRACK: Continuous Motion Moving Towards Left ── */}
        <div
          style={{
            overflow: 'hidden',
            width: '100%',
            position: 'relative',
            maskImage: 'linear-gradient(to right, transparent, black 4%, black 96%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 4%, black 96%, transparent)',
          }}
        >
          <div
            className="marquee-track-bottom"
            style={{
              gap: '28px',
            }}
          >
            {/* Half 1 */}
            <CardVacanciesComposite />
            <CardOrangeHero />
            <CardVacanciesComposite />
            <CardOrangeHero />
            <CardVacanciesComposite />
            <CardOrangeHero />

            {/* Half 2 (Exact duplicate for 50% translation seamless infinite loop) */}
            <CardVacanciesComposite />
            <CardOrangeHero />
            <CardVacanciesComposite />
            <CardOrangeHero />
            <CardVacanciesComposite />
            <CardOrangeHero />
          </div>
        </div>
      </div>

      {/* ── FRESHER JOBS SECTION MATCHING UI THEME & COLORS ── */}
      <FresherJobsSection onSelectJob={handleSelectFresherJob} />

      {/* ── DARK BRANDED FOOTER ── */}
      <Footer />

      {/* ── INTERACTIVE OPPORTUNITIES MODAL ── */}
      {showOpportunityModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
          onClick={() => {
            setShowOpportunityModal(false);
            setSelectedOpportunity(null);
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '28px',
              maxWidth: '850px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
              border: '3px solid #000000',
              display: 'flex',
              flexDirection: 'column',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '1.5rem 2rem',
                borderBottom: '2px solid #f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <QiwiLogo color="#ff7700" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 900, color: '#0f172a' }}>
                    Careers at Skye • Open Positions ({filteredOpportunities.length})
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    Join our high-impact engineering & product teams
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowOpportunityModal(false);
                  setSelectedOpportunity(null);
                }}
                style={{
                  background: '#f1f5f9',
                  border: '2px solid #000000',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  fontWeight: 900,
                  fontSize: '1rem',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            {/* Filter Tabs */}
            <div
              style={{
                padding: '1rem 2rem',
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
                background: '#f8fafc',
                borderBottom: '1px solid #e2e8f0',
              }}
            >
              {[
                { id: 'all', label: `All Positions (${counts.job + counts.internship + counts.hackathon})` },
                { id: 'job', label: `Jobs (${counts.job})` },
                { id: 'internship', label: `Internships (${counts.internship})` },
                { id: 'hackathon', label: `Hackathons (${counts.hackathon})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setModalFilterKind(tab.id as any)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    border: '2px solid #000000',
                    background: modalFilterKind === tab.id ? '#ff7700' : '#ffffff',
                    color: modalFilterKind === tab.id ? '#ffffff' : '#0f172a',
                    boxShadow: modalFilterKind === tab.id ? '2px 2px 0px #000000' : 'none',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Listings Body */}
            <div style={{ padding: '1.5rem 2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {selectedOpportunity ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <button
                    onClick={() => setSelectedOpportunity(null)}
                    style={{
                      alignSelf: 'flex-start',
                      background: 'none',
                      border: 'none',
                      color: '#ff7700',
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                    }}
                  >
                    ← Back to all positions
                  </button>
                  <div
                    style={{
                      border: '2px solid #000000',
                      borderRadius: '16px',
                      padding: '1.5rem',
                      background: '#fffbf5',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <span
                          style={{
                            background: '#ff7700',
                            color: '#ffffff',
                            fontWeight: 800,
                            fontSize: '0.72rem',
                            padding: '3px 8px',
                            borderRadius: '6px',
                          }}
                        >
                          {selectedOpportunity.kind.toUpperCase()}
                        </span>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginTop: '8px', color: '#0f172a' }}>
                          {selectedOpportunity.title}
                        </h2>
                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
                          {selectedOpportunity.org} • {selectedOpportunity.city} • {selectedOpportunity.mode}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#ff7700' }}>
                          {inr(selectedOpportunity.pay)} / {selectedOpportunity.payUnit === 'month' ? 'mo' : 'prize'}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Verified Company • Immediate Joining</span>
                      </div>
                    </div>

                    <p style={{ marginTop: '1rem', fontSize: '0.9rem', lineHeight: 1.6, color: '#334155' }}>
                      Experience required: {selectedOpportunity.exp}. Total applications: {selectedOpportunity.applicants}.
                    </p>

                    <div style={{ marginTop: '1rem' }}>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase' }}>
                        Required Skills:
                      </h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                        {selectedOpportunity.skills.map((skill) => (
                          <span
                            key={skill}
                            style={{
                              background: '#ffffff',
                              border: '1.5px solid #000000',
                              borderRadius: '6px',
                              padding: '3px 8px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => alert(`Thank you for applying to "${selectedOpportunity.title}"! Our HR team will reach out to you shortly.`)}
                      style={{
                        marginTop: '1.5rem',
                        width: '100%',
                        background: '#ff7700',
                        color: '#ffffff',
                        border: '2px solid #000000',
                        borderRadius: '12px',
                        padding: '12px',
                        fontWeight: 900,
                        fontSize: '1rem',
                        cursor: 'pointer',
                        boxShadow: '3px 3px 0px #000000',
                      }}
                    >
                      Apply for this Position
                    </button>
                  </div>
                </div>
              ) : (
                filteredOpportunities.map((opp) => (
                  <div
                    key={opp.id}
                    onClick={() => openDetail(opp)}
                    style={{
                      border: '2px solid #000000',
                      borderRadius: '16px',
                      padding: '1.25rem 1.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'transform 0.15s, box-shadow 0.15s',
                      background: '#ffffff',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '3px 3px 0px #000000';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            background: '#f1f5f9',
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: '4px',
                            color: '#475569',
                          }}
                        >
                          {opp.kind.toUpperCase()}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {opp.city} • {opp.mode}
                        </span>
                      </div>
                      <h4 style={{ margin: '6px 0 2px 0', fontSize: '1.1rem', fontWeight: 900, color: '#0f172a' }}>
                        {opp.title}
                      </h4>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                        {opp.org}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 900, color: '#ff7700', fontSize: '0.95rem' }}>
                        {inr(opp.pay)}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{opp.payUnit === 'month' ? '/ month' : 'prize'}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
