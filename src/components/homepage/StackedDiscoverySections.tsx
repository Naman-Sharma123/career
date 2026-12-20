'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Briefcase, MapPin } from 'lucide-react';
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

function DesktopCard({
  children,
  topOffset,
  isFirst,
}: {
  children: React.ReactNode;
  topOffset: number;
  isFirst: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  // Gentle smooth slide/scale as the next card scrolls cleanly over — zero clipping, zero extra space
  const scale = useTransform(scrollYProgress, [0, 1], [1, isFirst ? 0.95 : 1]);
  const y = useTransform(scrollYProgress, [0, 1], [0, isFirst ? -18 : 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, isFirst ? 0.85 : 1]);

  return (
    <div
      ref={ref}
      style={{
        position: 'sticky',
        top: `${topOffset}px`,
        zIndex: isFirst ? 10 : 20,
        marginBottom: isFirst ? '28px' : '0px',
      }}
    >
      <motion.div
        style={{
          scale,
          y,
          opacity,
          transformOrigin: 'top center',
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export default function StackedDiscoverySections({
  categories,
  onSelectFresherJob,
}: {
  categories: DiscoveryCategoryItem[];
  onSelectFresherJob: (job: FresherJob) => void;
}) {
  const router = useRouter();
  const tracksRef = useRef<HTMLDivElement>(null);
  const freshersRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 767);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  React.useEffect(() => {
    if (!isMobile) return;
    const onScroll = () => {
      const el = freshersRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setActiveIndex(rect.top < window.innerHeight * 0.55 ? 1 : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [isMobile]);

  const jumpToMobileCard = (idx: 0 | 1) => {
    setActiveIndex(idx);
    const target = idx === 0 ? tracksRef.current : freshersRef.current;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tracksCard = (
    <div
      className="stk-card"
      style={{
        backgroundColor: '#2B1DA6',
        color: '#FFFFFF',
        borderRadius: '26px',
        padding: 'clamp(28px, 3.6vw, 44px)',
        boxShadow: '0 22px 54px rgba(28, 18, 110, 0.24)',
        border: '1px solid rgba(255,255,255,0.12)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: 'auto',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{ maxWidth: '640px' }}>
          <h2
            className="stk-card-title"
            style={{
              fontSize: 'clamp(1.75rem, 3.4vw, 2.75rem)',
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
              fontSize: '0.92rem',
              color: 'rgba(255,255,255,0.8)',
              marginTop: '10px',
              lineHeight: 1.55,
              maxWidth: '520px',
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
          gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
          gap: '12px',
          marginTop: '24px',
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
                padding: '18px',
                minHeight: '132px',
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
              <div className="stk-tile-title" style={{ fontSize: '1.02rem', fontWeight: 800, lineHeight: 1.15 }}>
                {cat.label}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
        <button
          type="button"
          onClick={() => router.push('/jobs')}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#FFFFFF',
            color: '#151714',
            fontSize: '0.76rem',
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
    </div>
  );

  const freshersCard = (
    <div
      className="stk-card"
      style={{
        backgroundColor: '#FC5412',
        color: '#FFFFFF',
        borderRadius: '26px',
        padding: 'clamp(28px, 3.6vw, 44px)',
        boxShadow: '0 22px 54px rgba(210, 62, 12, 0.24)',
        border: '1px solid rgba(255,255,255,0.16)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: 'auto',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{ maxWidth: '640px' }}>
          <h2
            className="stk-card-title"
            style={{
              fontSize: 'clamp(1.75rem, 3.4vw, 2.75rem)',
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
              fontSize: '0.92rem',
              color: 'rgba(255,255,255,0.88)',
              marginTop: '10px',
              lineHeight: 1.55,
              maxWidth: '520px',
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
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px',
          marginTop: '24px',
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
              padding: '18px',
              textAlign: 'left',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '12px',
              minHeight: '154px',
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
                    fontSize: '0.66rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    backgroundColor: '#FFF0E8',
                    color: '#C23E08',
                  }}
                >
                  {job.tag}
                </span>
                <ArrowUpRight size={14} color="#151714" />
              </div>
              <div className="stk-job-title" style={{ fontSize: '0.98rem', fontWeight: 700, lineHeight: 1.25, marginTop: '8px' }}>
                {job.title}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem', color: '#555E57', marginTop: '4px' }}>
                <Briefcase size={11} /> {job.org}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid #EFECE3', fontSize: '0.74rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#61665F' }}>
                <MapPin size={10} /> {job.location}
              </span>
              <strong>{job.salary}</strong>
            </div>
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '20px' }}>
        <button
          type="button"
          onClick={() => router.push('/internships')}
          style={{
            padding: '10px 16px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.45)',
            backgroundColor: 'transparent',
            color: '#FFFFFF',
            fontSize: '0.76rem',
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
            padding: '10px 18px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#151714',
            color: '#FFFFFF',
            fontSize: '0.76rem',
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
    </div>
  );

  // Mobile view — same compact layout, now with smooth sticky on-scroll slide + tap jump pills
  if (isMobile) {
    return (
      <section
        className="stk-section"
        style={{
          width: '100%',
          backgroundColor: '#F5F4EF',
          position: 'relative',
          padding: '20px 12px 32px',
        }}
      >
        <div
          className="stk-mobile-tabs"
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '12px',
            position: 'sticky',
            top: '74px',
            zIndex: 40,
          }}
        >
          {[
            { idx: 0 as const, label: '01 Tracks', color: '#2B1DA6' },
            { idx: 1 as const, label: '02 Freshers', color: '#FC5412' },
          ].map((tab) => {
            const active = activeIndex === tab.idx;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => jumpToMobileCard(tab.idx)}
                style={{
                  padding: '7px 16px',
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: active ? tab.color : '#DFDDD5',
                  background: active ? tab.color : 'rgba(255,255,255,0.95)',
                  color: active ? '#FFFFFF' : '#555E57',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  boxShadow: active ? '0 6px 16px rgba(0,0,0,0.14)' : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div ref={tracksRef} style={{ scrollMarginTop: '120px' }}>
          <DesktopCard topOffset={122} isFirst={true}>
            {tracksCard}
          </DesktopCard>
        </div>

        <div ref={freshersRef} style={{ scrollMarginTop: '120px' }}>
          <DesktopCard topOffset={138} isFirst={false}>
            {freshersCard}
          </DesktopCard>
        </div>
      </section>
    );
  }

  // Desktop view — clean natural flow, zero clipping, zero extra space, smooth sticky slide
  return (
    <section
      style={{
        width: '100%',
        backgroundColor: '#F5F4EF',
        padding: '44px 24px 52px',
        position: 'relative',
      }}
    >
      <div
        style={{
          maxWidth: '1220px',
          margin: '0 auto',
          position: 'relative',
        }}
      >
        <DesktopCard topOffset={82} isFirst={true}>
          {tracksCard}
        </DesktopCard>

        <DesktopCard topOffset={104} isFirst={false}>
          {freshersCard}
        </DesktopCard>
      </div>
    </section>
  );
}
