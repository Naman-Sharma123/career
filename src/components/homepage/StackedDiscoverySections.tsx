'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  MapPin,
} from 'lucide-react';
import type { FresherJob } from './FresherJobsSection';

interface DiscoveryCategoryItem {
  tag: string;
  label: string;
  desc: string;
  href: string;
}

const TILE_COLORS = [
  { bg: '#DCFC50', ink: '#141714' },
  { bg: '#DFB69C', ink: '#2B1B12' },
  { bg: '#FCEE54', ink: '#1E2414' },
  { bg: '#F2F1EB', ink: '#141714' },
  { bg: '#99F6E4', ink: '#0F2926' },
  { bg: '#FBCFE8', ink: '#3B0F26' },
];

const FEATURED_FRESHER_JOBS: FresherJob[] = [
  {
    id: 'fj-1',
    title: 'Associate - Back Office',
    org: 'WNS Global Services',
    logoType: 'wns',
    location: 'Pune',
    salary: '₹2.74L / yr',
    tag: 'Full-time',
    categories: ['Big brands', 'Engineering'],
    activelyHiring: true,
    skills: ['Logistics', 'Documentation', 'Excel'],
    posted: '1d ago',
    applicants: 342,
  },
  {
    id: 'fj-5',
    title: 'Junior UI/UX Designer',
    org: 'Fernpath Studio',
    logoType: 'fernpath',
    location: 'Remote',
    salary: '₹3.2–4.8L / yr',
    tag: 'Remote',
    categories: ['Design', 'Work from home'],
    activelyHiring: true,
    skills: ['Figma', 'Prototyping', 'Systems'],
    posted: '1d ago',
    applicants: 612,
  },
  {
    id: 'fj-6',
    title: 'Junior Data Analyst',
    org: 'Nimbus Analytics',
    logoType: 'nimbus',
    location: 'Bengaluru',
    salary: '₹4.5–6.0L / yr',
    tag: 'Full-time',
    categories: ['Data Science', 'Engineering'],
    activelyHiring: true,
    skills: ['SQL', 'Python', 'Analytics'],
    posted: 'Today',
    applicants: 284,
  },
  {
    id: 'fj-4',
    title: 'Sales Associate',
    org: 'Lenskart',
    logoType: 'lenskart',
    location: 'Chennai',
    salary: '₹3.0–3.5L / yr',
    tag: 'Full-time',
    categories: ['Big brands', 'MBA'],
    activelyHiring: true,
    skills: ['Retail', 'Consulting', 'Growth'],
    posted: '3d ago',
    applicants: 467,
  },
];

export default function StackedDiscoverySections({
  categories,
  onSelectFresherJob,
}: {
  categories: DiscoveryCategoryItem[];
  onSelectFresherJob: (job: FresherJob) => void;
}) {
  const router = useRouter();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 767);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Smooth continuous 1:1 scroll slide between the 2 cards (Tracks -> Freshers)
  const { scrollYProgress } = useScroll({
    target: scrollContainerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setActiveIndex(latest >= 0.5 ? 1 : 0);
  });

  // Card 01 gently glides up & recedes; Card 02 smoothly slides up from below over it
  const card1Scale = useTransform(scrollYProgress, [0, 0.85], [1, 0.94]);
  const card1Y = useTransform(scrollYProgress, [0, 0.85], ['0%', '-6%']);
  const card1Opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.72]);
  const card2Y = useTransform(scrollYProgress, [0.08, 0.85], ['108%', '0%']);

  const scrollToStep = (idx: 0 | 1) => {
    setActiveIndex(idx);
    const el = scrollContainerRef.current;
    if (!el) return;
    const totalScrollable = el.offsetHeight - window.innerHeight;
    if (totalScrollable > 0) {
      const targetY = el.offsetTop + (idx === 0 ? 0 : totalScrollable * 0.92);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={scrollContainerRef}
      className="stk-section"
      style={{
        width: '100%',
        backgroundColor: '#F5F4EF',
        position: 'relative',
        height: '190vh',
      }}
    >
      <div
        className="stk-sticky"
        style={{
          position: 'sticky',
          top: '66px',
          height: 'calc(100vh - 66px)',
          minHeight: '580px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          overflow: 'hidden',
        }}
      >
        {/* Mobile-only compact 01 / 02 switcher */}
        <div className="stk-mobile-tabs">
          {[
            { idx: 0 as const, label: '01 Tracks', color: '#2B1DA6' },
            { idx: 1 as const, label: '02 Freshers', color: '#FC5412' },
          ].map((tab) => {
            const active = activeIndex === tab.idx;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => scrollToStep(tab.idx)}
                style={{
                  padding: '7px 16px',
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: active ? tab.color : '#DFDDD5',
                  background: active ? tab.color : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#555E57',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Desktop Side Step Pills (01 / 02) */}
        <div
          className="sig-hide-mobile"
          style={{
            position: 'absolute',
            left: '26px',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {[
            { idx: 0 as const, label: '01', color: '#2B1DA6' },
            { idx: 1 as const, label: '02', color: '#FC5412' },
          ].map((dot) => {
            const active = activeIndex === dot.idx;
            return (
              <button
                key={dot.label}
                type="button"
                onClick={() => scrollToStep(dot.idx)}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  border: '1px solid',
                  borderColor: active ? dot.color : '#DFDDD5',
                  background: active ? dot.color : 'rgba(255,255,255,0.88)',
                  color: active ? '#FFFFFF' : '#555E57',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: active ? '0 8px 18px rgba(0,0,0,0.16)' : 'none',
                }}
              >
                {dot.label}
              </button>
            );
          })}
        </div>

        {/* Smooth Slide Card Stage (2 Cards Only: Tracks & Freshers) */}
        <div
          className="stk-stage"
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '1080px',
            height: '500px',
            overflow: 'hidden',
            borderRadius: '26px',
          }}
        >
          {/* CARD 01: Royal Indigo — Discovery Tracks */}
          <motion.div
            className="stk-card"
            animate={
              isMobile
                ? { y: activeIndex === 1 ? '-6%' : '0%', scale: activeIndex === 1 ? 0.94 : 1, opacity: activeIndex === 1 ? 0.65 : 1 }
                : undefined
            }
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              inset: 0,
              ...(isMobile ? {} : { y: card1Y, scale: card1Scale, opacity: card1Opacity }),
              backgroundColor: '#2B1DA6',
              color: '#FFFFFF',
              borderRadius: '26px',
              padding: 'clamp(24px, 3.6vw, 42px)',
              boxShadow: '0 24px 60px rgba(28, 18, 110, 0.28)',
              border: '1px solid rgba(255,255,255,0.12)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              zIndex: 10,
              willChange: 'transform, opacity',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ maxWidth: '640px' }}>
                <h2
                  className="stk-card-title"
                  style={{
                    fontSize: 'clamp(1.7rem, 3.4vw, 2.75rem)',
                    fontWeight: 700,
                    lineHeight: 1.06,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Tracks that drive
                  <br />
                  your next move.
                </h2>
                <p
                  className="stk-card-desc"
                  style={{
                    fontSize: '0.9rem',
                    color: 'rgba(255,255,255,0.78)',
                    marginTop: '10px',
                    lineHeight: 1.55,
                    maxWidth: '500px',
                  }}
                >
                  Jump straight into curated disciplines — Engineering, AI &amp; Data, Product Design, Growth, Operations, and remote-first teams.
                </p>
              </div>
              <span className="sig-mono" style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.68)', fontWeight: 600, flexShrink: 0 }}>
                (01 / 02)
              </span>
            </div>

            <div
              className="stk-grid-2"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                gap: '12px',
                marginTop: '18px',
              }}
            >
              {categories.slice(0, 6).map((cat, idx) => {
                const palette = TILE_COLORS[idx % TILE_COLORS.length];
                return (
                  <button
                    key={cat.label}
                    type="button"
                    className="stk-tile"
                    onClick={() => router.push(cat.href)}
                    style={{
                      backgroundColor: palette.bg,
                      color: palette.ink,
                      border: 'none',
                      borderRadius: '16px',
                      padding: '16px',
                      minHeight: '128px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'transform 0.16s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-4px)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="sig-mono" style={{ fontSize: '0.68rem', fontWeight: 700, opacity: 0.7 }}>
                        {cat.tag}
                      </span>
                      <ArrowUpRight size={14} />
                    </div>
                    <div className="stk-tile-title" style={{ fontSize: '1rem', fontWeight: 800, lineHeight: 1.15 }}>
                      {cat.label}
                    </div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button
                type="button"
                onClick={() => router.push('/jobs')}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#FFFFFF',
                  color: '#151714',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                Explore All Tracks <ArrowRight size={13} />
              </button>
            </div>
          </motion.div>

          {/* CARD 02: Electric Tangerine — Early Career & Freshers (Smooth Slide Up Over Card 01) */}
          <motion.div
            className="stk-card"
            animate={
              isMobile
                ? { y: activeIndex === 1 ? '0%' : '108%' }
                : undefined
            }
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              inset: 0,
              ...(isMobile ? {} : { y: card2Y }),
              backgroundColor: '#FC5412',
              color: '#FFFFFF',
              borderRadius: '26px',
              padding: 'clamp(24px, 3.6vw, 42px)',
              boxShadow: '0 -12px 50px rgba(0, 0, 0, 0.22)',
              border: '1px solid rgba(255,255,255,0.16)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              zIndex: 20,
              willChange: 'transform',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ maxWidth: '640px' }}>
                <h2
                  className="stk-card-title"
                  style={{
                    fontSize: 'clamp(1.7rem, 3.4vw, 2.75rem)',
                    fontWeight: 700,
                    lineHeight: 1.06,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Kickstart your career
                  <br />
                  with top teams.
                </h2>
                <p
                  className="stk-card-desc"
                  style={{
                    fontSize: '0.9rem',
                    color: 'rgba(255,255,255,0.88)',
                    marginTop: '10px',
                    lineHeight: 1.55,
                    maxWidth: '500px',
                  }}
                >
                  Actively hiring fresher jobs, graduate cohorts, and internships built for ambitious early-career builders.
                </p>
              </div>
              <span className="sig-mono" style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.75)', fontWeight: 600, flexShrink: 0 }}>
                (02 / 02)
              </span>
            </div>

            <div
              className="stk-grid-2"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '12px',
                marginTop: '18px',
              }}
            >
              {FEATURED_FRESHER_JOBS.map((job) => (
                <button
                  key={job.id}
                  type="button"
                  className="stk-job-card"
                  onClick={() => onSelectFresherJob(job)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#151714',
                    border: 'none',
                    borderRadius: '16px',
                    padding: '16px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px',
                    minHeight: '148px',
                    boxShadow: '0 10px 26px rgba(0,0,0,0.12)',
                    transition: 'transform 0.16s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-4px)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span
                        className="sig-mono"
                        style={{
                          fontSize: '0.64rem',
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: '999px',
                          backgroundColor: '#FFF0E8',
                          color: '#C23E08',
                        }}
                      >
                        {job.tag}
                      </span>
                      <ArrowUpRight size={13} color="#151714" />
                    </div>
                    <div className="stk-job-title" style={{ fontSize: '0.96rem', fontWeight: 700, lineHeight: 1.25, marginTop: '8px' }}>
                      {job.title}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: '#555E57', marginTop: '4px' }}>
                      <Briefcase size={11} /> {job.org}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '7px', borderTop: '1px solid #EFECE3', fontSize: '0.72rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#61665F' }}>
                      <MapPin size={10} /> {job.location}
                    </span>
                    <strong>{job.salary}</strong>
                  </div>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px' }}>
              <button
                type="button"
                onClick={() => router.push('/internships')}
                style={{
                  padding: '9px 14px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.45)',
                  backgroundColor: 'transparent',
                  color: '#FFFFFF',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                Internships
              </button>
              <button
                type="button"
                onClick={() => router.push('/jobs')}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#151714',
                  color: '#FFFFFF',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                All Fresher Roles <ArrowRight size={13} />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
