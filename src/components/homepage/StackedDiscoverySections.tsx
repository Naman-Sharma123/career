'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Briefcase, MapPin } from 'lucide-react';
import type { FresherJob } from './FresherJobsSection';
import type { JobListing } from '@/data/listingsData';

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
  liveJobs = [],
  onSelectFresherJob,
}: {
  categories: DiscoveryCategoryItem[];
  liveJobs?: JobListing[];
  onSelectFresherJob: (job: FresherJob) => void;
}) {
  const router = useRouter();

  // Prefer real live English entry-level / early-career roles from India, UK, US, NY, Sydney
  const fresherCards = React.useMemo(() => {
    if (liveJobs.length >= 4) {
      const entryMatches = liveJobs.filter((j) =>
        /intern|fresher|junior|jr\.|associate|graduate|analyst|entry/i.test(`${j.title} ${j.experience}`)
      );
      const source = entryMatches.length >= 4 ? entryMatches : liveJobs;
      const seen = new Set<string>();
      const picked: JobListing[] = [];
      for (const j of source) {
        const key = `${j.company.toLowerCase()}|${j.title.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        picked.push(j);
        if (picked.length >= 4) break;
      }
      if (picked.length >= 4) {
        return picked.map((j) => ({
          id: j.id,
          title: j.title,
          org: j.company,
          location: j.location,
          salary: j.salary && !/competitive/i.test(j.salary) ? j.salary : j.workMode,
          tag: j.workMode,
          isLive: true,
        }));
      }
    }
    return FEATURED_FRESHER_JOBS.map((f) => ({
      id: f.id,
      title: f.title,
      org: f.org,
      location: f.location,
      salary: f.salary,
      tag: f.tag,
      isLive: false,
      raw: f,
    }));
  }, [liveJobs]);
  const sectionRef = useRef<HTMLElement>(null);
  const freshersRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 767);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Track Card 02 (Freshers) approaching so Card 01 subtly scales back while staying pinned
  const { scrollYProgress: coverProgress } = useScroll({
    target: freshersRef,
    offset: ['start end', 'start start'],
  });
  const card1Scale = useTransform(coverProgress, [0, 1], [1, 0.96]);
  const card1Dim = useTransform(coverProgress, [0, 1], [1, 0.88]);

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
    if (idx === 0) {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      freshersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="sig-paper-bg"
      style={{
        width: '100%',
        padding: isMobile ? '22px 12px 34px' : '44px 24px 56px',
        position: 'relative',
      }}
    >
      {/* Mobile-only sticky 01 / 02 switcher */}
      {isMobile && (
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
                  borderColor: active ? tab.color : '#D8D1C2',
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
      )}

      {/*
        SINGLE SHARED CONTAINER:
        Card 01 is position: sticky and STOPS at top: 84px.
        Card 02 is a direct sibling below it — as you scroll, Card 02 rides RIGHT UP
        and completely COVERS Card 01 at the exact same spot, with zero extra space below.
      */}
      <div
        style={{
          maxWidth: '1220px',
          margin: '0 auto',
          position: 'relative',
        }}
      >
        {/* CARD 01: Royal Indigo — Pinned in place while Card 02 scrolls up and covers it */}
        <div
          style={{
            position: 'sticky',
            top: isMobile ? '122px' : '84px',
            zIndex: 10,
          }}
        >
          <motion.div
            className="stk-card"
            style={{
              scale: card1Scale,
              opacity: card1Dim,
              transformOrigin: 'top center',
              backgroundColor: '#2B1DA6',
              color: '#FFFFFF',
              borderRadius: '26px',
              padding: 'clamp(22px, 3.6vw, 44px)',
              boxShadow: '0 22px 54px rgba(28, 18, 110, 0.24)',
              border: '1px solid rgba(255,255,255,0.12)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              willChange: 'transform, opacity',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ maxWidth: '640px' }}>
                <h2
                  className="stk-card-title"
                  style={{
                    fontSize: 'clamp(1.65rem, 3.4vw, 2.75rem)',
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
          </motion.div>
        </div>

        {/* CARD 02: Electric Tangerine — Scrolls smoothly UP and completely COVERS Card 01 */}
        <div
          ref={freshersRef}
          style={{
            position: 'relative',
            zIndex: 20,
            marginTop: isMobile ? '28px' : '42px',
            scrollMarginTop: isMobile ? '120px' : '84px',
          }}
        >
          <div
            className="stk-card"
            style={{
              backgroundColor: '#FC5412',
              color: '#FFFFFF',
              borderRadius: '26px',
              padding: 'clamp(22px, 3.6vw, 44px)',
              boxShadow: '0 -14px 48px rgba(0, 0, 0, 0.18), 0 22px 54px rgba(210, 62, 12, 0.24)',
              border: '1px solid rgba(255,255,255,0.16)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: isMobile ? 'auto' : '460px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ maxWidth: '640px' }}>
                <h2
                  className="stk-card-title"
                  style={{
                    fontSize: 'clamp(1.65rem, 3.4vw, 2.75rem)',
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
              {fresherCards.map((job) => (
                <button
                  key={job.id}
                  type="button"
                  className="stk-job-card"
                  onClick={() => {
                    if (job.isLive) {
                      router.push(`/jobs/${encodeURIComponent(job.id)}`);
                    } else if ('raw' in job && job.raw) {
                      onSelectFresherJob(job.raw);
                    }
                  }}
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
                    <div
                      className="stk-job-title"
                      style={{
                        fontSize: '0.96rem',
                        fontWeight: 700,
                        lineHeight: 1.25,
                        marginTop: '8px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {job.title}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.74rem',
                        color: '#555E57',
                        marginTop: '4px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <Briefcase size={11} style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {job.org}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      paddingTop: '8px',
                      borderTop: '1px solid #EFECE3',
                      fontSize: '0.73rem',
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        color: '#61665F',
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <MapPin size={10} style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {job.location}
                      </span>
                    </span>
                    <strong style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>{job.salary}</strong>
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
        </div>
      </div>
    </section>
  );
}
