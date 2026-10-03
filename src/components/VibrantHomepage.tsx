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

  // QIWI Logo component
  const QiwiLogo = ({ color = '#ff7700' }: { color?: string }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', userSelect: 'none' }}>
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="14" fill={color} />
        <ellipse cx="16" cy="16" rx="9" ry="11" fill="#ffffff" />
        <circle cx="17.5" cy="14" r="5" fill={color} />
        <circle cx="19" cy="13" r="2" fill="#ffffff" />
      </svg>
      <span
        style={{
          fontWeight: 900,
          fontSize: '1.25rem',
          letterSpacing: '-0.03em',
          color: color,
        }}
      >
        QIWI
      </span>
    </div>
  );

  // Pixel Q Badge
  const PixelQBadge = () => (
    <div
      style={{
        background: '#ffffff',
        border: '2.5px solid #000000',
        borderRadius: '6px',
        padding: '3px 7px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '2px 2px 0px #000000',
        fontWeight: 900,
        fontFamily: 'monospace',
        fontSize: '0.85rem',
        color: '#000000',
      }}
    >
      [Q]
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     CARD 1: Left Purple Card (Culture / Flex)
     ───────────────────────────────────────────────────────────── */
  const CardPurple = () => (
    <div
      style={{
        width: '320px',
        height: '346px',
        background: '#8056d4',
        borderRadius: '32px',
        padding: '24px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        boxShadow: '0 20px 45px rgba(0, 0, 0, 0.12)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Top sticker & small pill */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'flex-start' }}>
        <div style={{ fontSize: '1.9rem', filter: 'drop-shadow(1px 2px 0px rgba(0,0,0,0.3))' }}>
          💪
        </div>
        <div
          style={{
            background: '#ffffff',
            borderRadius: '16px',
            border: '2px solid #000000',
            padding: '8px 12px',
            fontSize: '0.72rem',
            fontWeight: 800,
            lineHeight: 1.25,
            color: '#000000',
            boxShadow: '2px 2px 0px #000000',
          }}
        >
          TOP<br />TIER<br />TEAM
        </div>
      </div>

      {/* Massive Semi-transparent Russian Letters replaced with English FOR */}
      <div
        style={{
          position: 'absolute',
          bottom: '20px',
          left: '-10px',
          fontSize: '7.5rem',
          fontWeight: 900,
          color: 'rgba(255, 255, 255, 0.22)',
          letterSpacing: '-0.04em',
          lineHeight: 0.85,
          pointerEvents: 'none',
        }}
      >
        FOR
      </div>

      {/* Circular Team Avatar at bottom-right */}
      <div
        style={{
          position: 'absolute',
          bottom: '24px',
          right: '24px',
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          border: '3px solid #ff7700',
          overflow: 'hidden',
          boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
          background: '#475569',
        }}
      >
        <Image
          src="/images/qiwi-circle-team.png"
          alt="Team Member"
          width={52}
          height={52}
          style={{ objectFit: 'cover' }}
        />
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     CARD 2: Center Main Hero Card (White)
     ───────────────────────────────────────────────────────────── */
  const CardHero = () => (
    <div
      style={{
        width: '702px',
        height: '346px',
        background: '#ffffff',
        borderRadius: '32px',
        padding: '20px 24px 0 26px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        boxShadow: '0 20px 45px rgba(0, 0, 0, 0.12)',
        overflow: 'hidden',
      }}
    >
      {/* Top Navbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        }}
      >
        <QiwiLogo color="#ff7700" />

        {/* Nav links */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            fontSize: '0.8rem',
            fontWeight: 700,
            color: '#334155',
          }}
        >
          <span style={{ cursor: 'pointer' }} onClick={() => openListings('all')}>Life</span>
          <span style={{ cursor: 'pointer' }} onClick={() => openListings('job')}>Products</span>
          <span style={{ cursor: 'pointer' }} onClick={() => openListings('job')}>Teams</span>
          <span style={{ cursor: 'pointer' }} onClick={() => openListings('all')}>Freshers</span>
          <span style={{ cursor: 'pointer' }} onClick={() => openListings('internship')}>Engineering</span>
          <span style={{ cursor: 'pointer' }} onClick={() => openListings('all')}>Blog</span>
        </div>

        {/* Action button */}
        <button
          onClick={() => openListings('all')}
          style={{
            background: '#ff7700',
            color: '#ffffff',
            border: '2px solid #000000',
            borderRadius: '10px',
            padding: '7px 18px',
            fontWeight: 800,
            fontSize: '0.8rem',
            cursor: 'pointer',
            boxShadow: '2px 2px 0px #000000',
            transition: 'transform 0.15s ease',
          }}
          onMouseDown={(e) => (e.currentTarget.style.transform = 'translate(1px, 1px)')}
          onMouseUp={(e) => (e.currentTarget.style.transform = 'translate(0, 0)')}
        >
          Explore Jobs
        </button>
      </div>

      {/* Body: Left Headline & Subtext + Right Team Cutout */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          height: '100%',
          position: 'relative',
        }}
      >
        {/* Left Column Text */}
        <div
          style={{
            maxWidth: '310px',
            paddingBottom: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            zIndex: 2,
          }}
        >
          <h1
            style={{
              fontSize: '2.15rem',
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              color: '#000000',
              textTransform: 'uppercase',
              margin: 0,
            }}
          >
            EVERY VOICE
            <br />
            MATTERS
          </h1>

          <p
            style={{
              fontSize: '0.78rem',
              lineHeight: 1.45,
              color: '#475569',
              fontWeight: 500,
              margin: 0,
            }}
          >
            We build next-generation career & digital platforms for students and businesses — fostered in an atmosphere of freedom, trust, and drive.
          </p>

          <div>
            <button
              onClick={() => openListings('all')}
              style={{
                background: '#ff7700',
                color: '#ffffff',
                border: '2px solid #000000',
                borderRadius: '10px',
                padding: '9px 22px',
                fontWeight: 800,
                fontSize: '0.82rem',
                cursor: 'pointer',
                boxShadow: '2px 2px 0px #000000',
                transition: 'transform 0.15s ease',
              }}
              onMouseDown={(e) => (e.currentTarget.style.transform = 'translate(1px, 1px)')}
              onMouseUp={(e) => (e.currentTarget.style.transform = 'translate(0, 0)')}
            >
              Explore Jobs
            </button>
          </div>
        </div>

        {/* Right Column: 3 Team Members with comic badges & stickers */}
        <div
          style={{
            position: 'absolute',
            right: '-12px',
            bottom: '0',
            width: '390px',
            height: '275px',
            pointerEvents: 'none',
          }}
        >
          <Image
            src="/images/qiwi-team-perfect.png"
            alt="Team Members"
            width={390}
            height={275}
            priority
            style={{
              objectFit: 'contain',
              objectPosition: 'bottom right',
            }}
          />
        </div>
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     CARD 3: Right Typography Card (Outline)
     ───────────────────────────────────────────────────────────── */
  const CardOutline = () => (
    <div
      style={{
        width: '320px',
        height: '346px',
        background: '#ffffff',
        borderRadius: '32px',
        padding: '24px 28px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        boxShadow: '0 20px 45px rgba(0, 0, 0, 0.12)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Top QIWI Logo */}
      <div>
        <QiwiLogo color="#ff7700" />
      </div>

      {/* Massive Outlined Words */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          fontWeight: 900,
          fontSize: '3.3rem',
          lineHeight: 0.95,
          letterSpacing: '-0.02em',
        }}
      >
        <div className="text-outline-thick">SCALE</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#000000' }}>
          <span style={{ fontSize: '2rem' }}>🔥</span>
          <span>CODE</span>
        </div>
        <div className="text-outline-thick">TEAM</div>
        <div className="text-outline-thick">DRIVE</div>
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     CARD 4: Bottom Left Composite Card (Promo + 4 Vacancies Grid)
     ───────────────────────────────────────────────────────────── */
  const CardVacanciesComposite = () => (
    <div
      style={{
        width: '702px',
        height: '346px',
        background: '#ffffff',
        borderRadius: '32px',
        padding: '16px',
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: '235px 1fr',
        gap: '14px',
        flexShrink: 0,
        boxShadow: '0 20px 45px rgba(0, 0, 0, 0.12)',
        overflow: 'hidden',
      }}
    >
      {/* Left Column: Blue Promo Block */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
        }}
      >
        {/* Blue graphic container with stickers */}
        <div
          style={{
            height: '175px',
            background: '#1a73e8',
            borderRadius: '20px',
            padding: '14px',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.2)',
          }}
        >
          {/* Top tag */}
          <div className="comic-tag" style={{ alignSelf: 'flex-start' }}>
            #JOIN_NAVNEET
          </div>

          {/* Floating badges */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px' }}>
            <PixelQBadge />
            <span style={{ fontSize: '1.8rem', filter: 'drop-shadow(1px 2px 0px rgba(0,0,0,0.2))' }}>⛵</span>
            <span style={{ fontSize: '1.8rem', filter: 'drop-shadow(1px 2px 0px rgba(0,0,0,0.2))' }}>🏆</span>
          </div>
        </div>

        {/* Text bottom */}
        <div style={{ padding: '8px 4px 4px 4px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <h4
            style={{
              fontSize: '1.05rem',
              fontWeight: 900,
              textTransform: 'uppercase',
              color: '#000000',
              margin: 0,
            }}
          >
            BUSINESS GROWTH
          </h4>
          <p
            style={{
              fontSize: '0.67rem',
              lineHeight: 1.35,
              color: '#64748b',
              margin: 0,
            }}
          >
            Empowering next-gen teams with automated workflows, high-speed architectures, and scalable cloud solutions.
          </p>
          <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
            <span
              style={{
                fontSize: '0.65rem',
                border: '1px solid #cbd5e1',
                padding: '2px 8px',
                borderRadius: '999px',
                fontWeight: 600,
                color: '#475569',
              }}
            >
              Hybrid
            </span>
            <span
              style={{
                fontSize: '0.65rem',
                border: '1px solid #cbd5e1',
                padding: '2px 8px',
                borderRadius: '999px',
                fontWeight: 600,
                color: '#475569',
              }}
            >
              1-3 Yrs Exp
            </span>
          </div>
        </div>
      </div>

      {/* Right Column: 2x2 Grid of Vacancy Tiles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: '12px',
          height: '100%',
        }}
      >
        {/* Tile 1: SQL/ETL */}
        <div
          onClick={() => openListings('job')}
          style={{
            border: '2px solid #000000',
            borderRadius: '20px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#ffffff',
            cursor: 'pointer',
            transition: 'transform 0.15s, box-shadow 0.15s',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2rem' }}>🔄</span>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7c3aed' }}>
              Fintech & Cloud
            </span>
          </div>
          <h5
            style={{
              fontSize: '0.78rem',
              fontWeight: 900,
              textTransform: 'uppercase',
              color: '#000000',
              margin: 0,
              lineHeight: 1.25,
            }}
          >
            SQL / ETL DEVELOPER (JUNIOR+, MID)
          </h5>
        </div>

        {/* Tile 2: QIWI Wallet Specialist */}
        <div
          onClick={() => openListings('internship')}
          style={{
            border: '2px solid #000000',
            borderRadius: '20px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#ffffff',
            cursor: 'pointer',
            transition: 'transform 0.15s, box-shadow 0.15s',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2rem' }}>💳</span>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0284c7' }}>
              Merchant APIs
            </span>
          </div>
          <h5
            style={{
              fontSize: '0.78rem',
              fontWeight: 900,
              textTransform: 'uppercase',
              color: '#000000',
              margin: 0,
              lineHeight: 1.25,
            }}
          >
            PAYMENT PLATFORM SPECIALIST
          </h5>
        </div>

        {/* Tile 3: Operations & Compliance */}
        <div
          onClick={() => openListings('internship')}
          style={{
            border: '2px solid #000000',
            borderRadius: '20px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: '#ffffff',
            cursor: 'pointer',
            transition: 'transform 0.15s, box-shadow 0.15s',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2rem' }}>💻</span>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569' }}>
              Core Infrastructure
            </span>
          </div>
          <h5
            style={{
              fontSize: '0.74rem',
              fontWeight: 900,
              textTransform: 'uppercase',
              color: '#000000',
              margin: 0,
              lineHeight: 1.25,
            }}
          >
            OPERATIONS & COMPLIANCE SPECIALIST
          </h5>
        </div>

        {/* Tile 4: Solid Bright Orange 146+ Vacancies */}
        <div
          onClick={() => openListings('all')}
          style={{
            background: '#ff7700',
            borderRadius: '20px',
            padding: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(255, 119, 0, 0.35)',
            transition: 'transform 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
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
            146+ MORE JOBS +
          </span>
        </div>
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     CARD 5: Bottom Right Orange Hero Card
     ───────────────────────────────────────────────────────────── */
  const CardOrangeHero = () => (
    <div
      style={{
        width: '680px',
        height: '346px',
        background: '#ff7700',
        borderRadius: '32px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        boxShadow: '0 20px 45px rgba(0, 0, 0, 0.12)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Top White Strip Bar */}
      <div
        style={{
          background: '#ffffff',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        }}
      >
        <QiwiLogo color="#ff7700" />
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>
          <span>FRESH TALENT</span>
          <span>NAVNEET TECH ⌵</span>
        </div>
      </div>

      {/* Main Bold Text in Orange Body */}
      <div
        style={{
          padding: '0 28px 24px 28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          height: '100%',
          position: 'relative',
        }}
      >
        <h2
          style={{
            fontSize: '2.5rem',
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            color: '#ffffff',
            textTransform: 'uppercase',
            margin: 0,
          }}
        >
          FOR OVER 20 YEARS
          <br />
          WE EMPOWER
          <br />
          CAREERS & DIGITAL
          <br />
          SOLUTIONS FOR
          <br />
          <span style={{ color: '#000000' }}>EVERYONE</span>
        </h2>

        {/* Floating stickers positioned exactly like the screenshot */}
        <div style={{ position: 'absolute', bottom: '65px', right: '140px', fontSize: '1.9rem' }}>
          🔥
        </div>
        <div style={{ position: 'absolute', bottom: '26px', right: '195px', fontSize: '1.9rem' }}>
          💪
        </div>
        <div style={{ position: 'absolute', bottom: '32px', right: '135px', fontSize: '1.7rem' }}>
          💖
        </div>
        <div style={{ position: 'absolute', bottom: '20px', right: '90px' }}>
          <PixelQBadge />
        </div>
        <div
          className="speech-bubble"
          style={{
            position: 'absolute',
            bottom: '26px',
            right: '18px',
            fontSize: '0.85rem',
            padding: '5px 12px',
          }}
        >
          JOIN NOW
        </div>
      </div>
    </div>
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#45b5eb',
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
        <div style={{ overflow: 'hidden', width: '100%', position: 'relative' }}>
          <div
            className="marquee-track-top"
            style={{
              gap: '32px',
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
        <div style={{ overflow: 'hidden', width: '100%', position: 'relative' }}>
          <div
            className="marquee-track-bottom"
            style={{
              gap: '32px',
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
