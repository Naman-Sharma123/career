'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  ArrowUpRight,
  Bookmark,
  X,
  Briefcase,
  Clock,
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import FresherJobsSection, { FresherJob } from './homepage/FresherJobsSection';
import OpportunityRadar from './signal/OpportunityRadar';
import JobCard from './jobs/JobCard';
import { OPPORTUNITIES } from '@/lib/data';
import { applyBoard, emptyState, inr } from '@/lib/board';
import { fetchLiveJobs } from '@/lib/api';
import { useAuth } from '@/components/authentations';
import type { BoardState, Kind, Opportunity } from '@/lib/types';
import type { JobListing } from '@/data/listingsData';

interface VibrantHomepageProps {
  onReplayIntro: () => void;
  showNavbar?: boolean;
}

const QUICK_SUGGESTIONS = ['React', 'AI & ML', 'Product Design', 'Remote', 'Backend', 'Data'];

export default function VibrantHomepage({ showNavbar = true }: VibrantHomepageProps) {
  const router = useRouter();
  const { user, isJobSaved, toggleSaveJob, openAuthModal } = useAuth();

  const [showOpportunityModal, setShowOpportunityModal] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [modalFilterKind, setModalFilterKind] = useState<Kind | 'all'>('all');

  const [heroSearch, setHeroSearch] = useState('');
  const [heroLocation, setHeroLocation] = useState('');
  const [heroWorkMode, setHeroWorkMode] = useState<'All' | 'Remote' | 'Hybrid' | 'On-site'>('All');

  const [liveTotalJobs, setLiveTotalJobs] = useState<number | null>(null);
  const [liveSampleJobs, setLiveSampleJobs] = useState<JobListing[]>([]);
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetchLiveJobs({ limit: 12, sort: 'newest' });
        if (mounted && res.jobs.length > 0) {
          setLiveTotalJobs(res.totalJobs);
          setLiveSampleJobs(res.jobs);
        }
      } catch {
        // Fallback to curated OPPORTUNITIES silently
      } finally {
        if (mounted) setIsLoadingLive(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const [state] = useState<BoardState>({
    ...emptyState,
    saved: [],
  });

  const filteredOpportunities = useMemo(() => {
    return applyBoard(OPPORTUNITIES, {
      ...state,
      kind: modalFilterKind !== 'all' ? modalFilterKind : state.kind,
    });
  }, [state, modalFilterKind]);

  const radarOpportunities: Opportunity[] = useMemo(() => {
    if (liveSampleJobs.length === 0) return [...OPPORTUNITIES];
    return liveSampleJobs.slice(0, 5).map((j) => ({
      id: j.id,
      kind: 'job',
      title: j.title,
      org: j.company,
      initials: j.companyInitials,
      city: j.location,
      mode: j.workMode,
      exp: 'some',
      pay: j.salaryMin ? Math.round(j.salaryMin / 12) : 0,
      payUnit: 'month',
      skills: j.skills,
      closes: 'Open',
      posted: j.postedDate,
      applicants: j.applicants,
    }));
  }, [liveSampleJobs]);

  const openDetail = (opp: Opportunity) => {
    if (liveSampleJobs.some((j) => j.id === opp.id)) {
      router.push(`/jobs/${opp.id}`);
      return;
    }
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

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const combinedQuery = [heroSearch.trim(), heroLocation.trim()].filter(Boolean).join(' ');
    if (combinedQuery) params.set('q', combinedQuery);
    if (heroWorkMode !== 'All') params.set('workMode', heroWorkMode);
    const qs = params.toString();
    router.push(qs ? `/jobs?${qs}` : '/jobs');
  };

  const handleBookmarkLive = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!user) {
      openAuthModal('login');
      return;
    }
    await toggleSaveJob(id);
  };

  const leadOpportunity = OPPORTUNITIES[0];
  const secondaryFeatured = OPPORTUNITIES.slice(1, 5);

  const discoveryCategories = [
    {
      label: 'Engineering & Tech',
      desc: 'Systems, Frontend, Backend, Cloud & DevOps roles across product teams.',
      href: '/jobs?category=Engineering%20%26%20Tech',
      tag: '01',
    },
    {
      label: 'AI & Machine Learning',
      desc: 'Applied ML engineering, LLM evaluation, and scalable data pipelines.',
      href: '/jobs?category=AI%20%26%20Data%20Science',
      tag: '02',
    },
    {
      label: 'Product & Design',
      desc: 'Design systems, UX architecture, and product leadership tracks.',
      href: '/jobs?category=Product%20%26%20Design',
      tag: '03',
    },
    {
      label: 'Growth & Marketing',
      desc: 'Brand strategy, SEO, demand generation, and developer advocacy.',
      href: '/jobs?category=Growth%20%26%20Marketing',
      tag: '04',
    },
    {
      label: 'Operations & Finance',
      desc: 'Business strategy, financial modeling, and people operations.',
      href: '/jobs?category=Operations%20%26%20Finance',
      tag: '05',
    },
    {
      label: 'Internships & Cohorts',
      desc: 'Paid early-career fellowships and engineering internship tracks.',
      href: '/internships',
      tag: '06',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
      {showNavbar && (
        <Header
          onOpenJobs={(category) =>
            router.push(category ? `/jobs?category=${encodeURIComponent(category)}` : '/jobs')
          }
          onOpenInternships={(category) =>
            router.push(category ? `/internships?category=${encodeURIComponent(category)}` : '/internships')
          }
          onOpenSearch={(q) => {
            if (q && q.trim()) router.push(`/jobs?q=${encodeURIComponent(q.trim())}`);
          }}
        />
      )}

      {/* ── DARK HERO SECTION (#0B0D0E) ── */}
      <section style={{ width: '100%', backgroundColor: '#0B0D0E', color: '#F5F5F0', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ maxWidth: '1320px', width: '100%', margin: '0 auto', padding: '56px 24px 64px' }}>
          <div
            className="sig-hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.15fr 0.85fr',
              gap: '40px',
              alignItems: 'center',
            }}
          >
            {/* Left: Editorial Hero + Bright Interactive Search */}
            <div>
              <div
                className="sig-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 12px',
                  borderRadius: '999px',
                  backgroundColor: '#15191A',
                  border: '1px solid rgba(255,255,255,0.12)',
                  fontSize: '0.75rem',
                  color: '#B6BDB6',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  marginBottom: '22px',
                }}
              >
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    backgroundColor: '#C5FF65',
                  }}
                />
                SKYE CAREERS · OPPORTUNITY DISCOVERY
              </div>

              <h1
                className="sig-display"
                style={{
                  fontSize: 'clamp(2.5rem, 4.8vw, 4rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.03em',
                  lineHeight: 1.06,
                  color: '#F5F5F0',
                  marginBottom: '18px',
                }}
              >
                OPPORTUNITY IS EVERYWHERE.
                <br />
                <span style={{ color: '#C5FF65' }}>FIND YOUR SIGNAL.</span>
              </h1>

              <p
                style={{
                  fontSize: '1.05rem',
                  color: '#B6BDB6',
                  lineHeight: 1.65,
                  maxWidth: '540px',
                  marginBottom: '28px',
                  fontWeight: 400,
                }}
              >
                Discover opportunities worth your next move. Explore thousands of jobs, companies, and career possibilities.
              </p>

              {/* Bright, High-Contrast Search Toolbar */}
              <form
                onSubmit={handleHeroSearchSubmit}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7E1',
                  borderRadius: '14px',
                  padding: '12px',
                  boxShadow: '0 16px 40px rgba(0,0,0,0.35)',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  <div
                    style={{
                      flex: '1 1 200px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: '#FAFAF7',
                      border: '1px solid #E5E7E1',
                      borderRadius: '10px',
                      padding: '11px 12px',
                    }}
                  >
                    <Search size={16} color="#555E57" />
                    <input
                      type="text"
                      value={heroSearch}
                      onChange={(e) => setHeroSearch(e.target.value)}
                      placeholder="Job title, skill, or company..."
                      style={{
                        border: 'none',
                        outline: 'none',
                        background: 'transparent',
                        color: '#171B18',
                        fontSize: '0.94rem',
                        width: '100%',
                      }}
                    />
                  </div>

                  <div
                    style={{
                      flex: '0 1 170px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: '#FAFAF7',
                      border: '1px solid #E5E7E1',
                      borderRadius: '10px',
                      padding: '11px 12px',
                    }}
                  >
                    <MapPin size={15} color="#555E57" />
                    <input
                      type="text"
                      value={heroLocation}
                      onChange={(e) => setHeroLocation(e.target.value)}
                      placeholder="Location..."
                      style={{
                        border: 'none',
                        outline: 'none',
                        background: 'transparent',
                        color: '#171B18',
                        fontSize: '0.94rem',
                        width: '100%',
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    className="sig-btn-primary"
                    style={{ padding: '11px 20px', fontSize: '0.92rem', flexShrink: 0 }}
                  >
                    Search
                  </button>
                </div>

                {/* Work Mode Pills + Suggestions */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    marginTop: '10px',
                    paddingTop: '10px',
                    borderTop: '1px solid #EAECE7',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {(['All', 'Remote', 'Hybrid', 'On-site'] as const).map((mode) => {
                      const active = heroWorkMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setHeroWorkMode(mode)}
                          style={{
                            padding: '5px 11px',
                            borderRadius: '7px',
                            border: '1px solid',
                            borderColor: active ? '#171B18' : '#E5E7E1',
                            backgroundColor: active ? '#C5FF65' : '#FAFAF7',
                            color: '#171B18',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {mode}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                    <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#737B75' }}>
                      Try:
                    </span>
                    {QUICK_SUGGESTIONS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => router.push(`/jobs?q=${encodeURIComponent(tag)}`)}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: '#171B18',
                          fontSize: '0.8rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          textUnderlineOffset: '3px',
                        }}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </div>

            {/* Right: Dark Opportunity Radar */}
            <OpportunityRadar
              opportunities={radarOpportunities}
              onSelectOpportunity={openDetail}
              totalAvailable={liveTotalJobs ?? OPPORTUNITIES.length}
            />
          </div>
        </div>
      </section>

      {/* ── WARM IVORY BODY (#F5F4EF) ── */}
      {/* Latest Live Jobs from Database */}
      <section
        style={{
          maxWidth: '1320px',
          width: '100%',
          margin: '0 auto',
          padding: '52px 24px 56px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <div>
            <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600, textTransform: 'uppercase' }}>
              {liveTotalJobs ? `● Live Database · ${liveTotalJobs.toLocaleString()} Jobs` : 'Featured Signals'}
            </span>
            <h2 className="sig-display" style={{ fontSize: 'clamp(1.6rem, 2.5vw, 1.95rem)', fontWeight: 700, letterSpacing: '-0.02em', color: '#171B18', marginTop: '4px' }}>
              Latest opportunities
            </h2>
          </div>
          <button
            type="button"
            onClick={() => router.push('/jobs')}
            className="sig-btn-secondary"
            style={{ padding: '9px 16px', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            Explore all {liveTotalJobs ? liveTotalJobs.toLocaleString() : ''} roles <ArrowUpRight size={15} />
          </button>
        </div>

        {isLoadingLive ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7E1',
                  borderRadius: '14px',
                  padding: '22px',
                  height: '200px',
                }}
              >
                <div className="sig-skeleton" style={{ width: '48%', height: '14px', marginBottom: '14px' }} />
                <div className="sig-skeleton" style={{ width: '85%', height: '20px', marginBottom: '10px' }} />
                <div className="sig-skeleton" style={{ width: '60%', height: '14px' }} />
              </div>
            ))}
          </div>
        ) : liveSampleJobs.length > 0 ? (
          <>
            <div
              className="sig-two-col"
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1.35fr',
                gap: '16px',
                alignItems: 'stretch',
                marginBottom: '20px',
              }}
            >
              {/* Lead Live Job Card */}
              <div
                onClick={() => router.push(`/jobs/${liveSampleJobs[0].id}`)}
                className="sig-card-light"
                style={{
                  padding: '28px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                    <span
                      className="sig-mono"
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: '#171B18',
                        backgroundColor: '#C5FF65',
                        padding: '3px 9px',
                        borderRadius: '6px',
                        textTransform: 'uppercase',
                      }}
                    >
                      New Arrival
                    </span>
                    <span className="sig-mono" style={{ fontSize: '0.8rem', color: '#555E57' }}>
                      {liveSampleJobs[0].postedDate}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.94rem', fontWeight: 600, color: '#555E57', marginBottom: '6px' }}>
                    {liveSampleJobs[0].company}
                  </div>

                  <h3 className="sig-display" style={{ fontSize: '1.45rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.25, color: '#171B18', marginBottom: '20px' }}>
                    {liveSampleJobs[0].title}
                  </h3>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '14px',
                      padding: '16px 0',
                      borderTop: '1px solid #EAECE7',
                      borderBottom: '1px solid #EAECE7',
                      marginBottom: '18px',
                    }}
                  >
                    <div>
                      <div className="sig-mono" style={{ fontSize: '0.75rem', color: '#737B75', textTransform: 'uppercase' }}>Location</div>
                      <div style={{ fontSize: '0.92rem', color: '#171B18', fontWeight: 600, marginTop: '2px' }}>{liveSampleJobs[0].location}</div>
                    </div>
                    <div>
                      <div className="sig-mono" style={{ fontSize: '0.75rem', color: '#737B75', textTransform: 'uppercase' }}>Work Mode</div>
                      <div style={{ fontSize: '0.92rem', color: '#171B18', fontWeight: 600, marginTop: '2px' }}>{liveSampleJobs[0].workMode}</div>
                    </div>
                    <div>
                      <div className="sig-mono" style={{ fontSize: '0.75rem', color: '#737B75', textTransform: 'uppercase' }}>Compensation</div>
                      <div className="sig-mono" style={{ fontSize: '0.9rem', color: '#171B18', fontWeight: 700, marginTop: '2px' }}>
                        {liveSampleJobs[0].salary}
                      </div>
                    </div>
                    <div>
                      <div className="sig-mono" style={{ fontSize: '0.75rem', color: '#737B75', textTransform: 'uppercase' }}>Experience</div>
                      <div style={{ fontSize: '0.9rem', color: '#555E57', marginTop: '2px' }}>{liveSampleJobs[0].experience}</div>
                    </div>
                  </div>

                  {liveSampleJobs[0].skills?.length > 0 && (
                    <div style={{ fontSize: '0.85rem', color: '#555E57', marginBottom: '20px' }}>
                      {liveSampleJobs[0].skills.slice(0, 4).join('  ·  ')}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="sig-mono" style={{ fontSize: '0.82rem', color: '#555E57' }}>
                    {liveSampleJobs[0].category}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.9rem', fontWeight: 700, color: '#171B18' }}>
                    View &amp; Apply <ArrowUpRight size={15} />
                  </span>
                </div>
              </div>

              {/* Secondary 2x2 Live Jobs Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                {liveSampleJobs.slice(1, 5).map((job) => {
                  const saved = isJobSaved(job.id);
                  return (
                    <div
                      key={job.id}
                      onClick={() => router.push(`/jobs/${job.id}`)}
                      className="sig-card-light"
                      style={{
                        padding: '22px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '16px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                          <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600 }}>
                            {job.company}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleBookmarkLive(e, job.id)}
                            aria-label={saved ? 'Remove bookmark' : 'Save role'}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '7px',
                              border: '1px solid #E5E7E1',
                              backgroundColor: saved ? '#C5FF65' : '#FAFAF7',
                              color: '#171B18',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Bookmark size={14} fill={saved ? '#171B18' : 'none'} />
                          </button>
                        </div>
                        <h3 className="sig-display" style={{ fontSize: '1.12rem', fontWeight: 600, color: '#171B18', marginBottom: '6px', lineHeight: 1.3 }}>
                          {job.title}
                        </h3>
                        <div style={{ fontSize: '0.84rem', color: '#555E57' }}>
                          {job.workMode} · {job.location}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #EAECE7' }}>
                        <span className="sig-mono" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#171B18' }}>
                          {job.salary}
                        </span>
                        <ArrowUpRight size={15} color="#171B18" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Additional Newly Scraped Jobs Grid */}
            {liveSampleJobs.length > 5 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                {liveSampleJobs.slice(5, 11).map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div
            className="sig-two-col"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1.35fr',
              gap: '16px',
              alignItems: 'stretch',
            }}
          >
            {leadOpportunity && (
              <div
                onClick={() => openDetail(leadOpportunity)}
                className="sig-card-light"
                style={{
                  padding: '28px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                    <span
                      className="sig-mono"
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: '#171B18',
                        backgroundColor: '#C5FF65',
                        padding: '3px 9px',
                        borderRadius: '6px',
                        textTransform: 'uppercase',
                      }}
                    >
                      Featured Spotlight
                    </span>
                    <span className="sig-mono" style={{ fontSize: '0.8rem', color: '#555E57' }}>
                      Posted {leadOpportunity.posted}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.94rem', fontWeight: 600, color: '#555E57', marginBottom: '6px' }}>
                    {leadOpportunity.org}
                  </div>
                  <h3 className="sig-display" style={{ fontSize: '1.45rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.25, color: '#171B18', marginBottom: '20px' }}>
                    {leadOpportunity.title}
                  </h3>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="sig-mono" style={{ fontSize: '0.82rem', color: '#555E57' }}>
                    {leadOpportunity.applicants} applicants
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.9rem', fontWeight: 700, color: '#171B18' }}>
                    Inspect role <ArrowUpRight size={15} />
                  </span>
                </div>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
              {secondaryFeatured.map((opp) => (
                <div
                  key={opp.id}
                  onClick={() => openDetail(opp)}
                  className="sig-card-light"
                  style={{ padding: '22px', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}
                >
                  <div>
                    <div className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600, marginBottom: '10px' }}>
                      {opp.org}
                    </div>
                    <h3 className="sig-display" style={{ fontSize: '1.15rem', fontWeight: 600, color: '#171B18', marginBottom: '6px' }}>
                      {opp.title}
                    </h3>
                    <div style={{ fontSize: '0.85rem', color: '#555E57' }}>
                      {opp.mode} · {opp.city}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #EAECE7' }}>
                    <span className="sig-mono" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#171B18' }}>
                      {inr(opp.pay)}/mo
                    </span>
                    <ArrowUpRight size={15} color="#171B18" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Discovery Categories */}
      <section
        style={{
          maxWidth: '1320px',
          width: '100%',
          margin: '0 auto',
          padding: '48px 24px',
          borderTop: '1px solid #E5E7E1',
        }}
      >
        <div style={{ marginBottom: '24px' }}>
          <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600, textTransform: 'uppercase' }}>
            Discovery Tracks
          </span>
          <h2 className="sig-display" style={{ fontSize: 'clamp(1.6rem, 2.5vw, 1.95rem)', fontWeight: 700, letterSpacing: '-0.02em', color: '#171B18', marginTop: '4px' }}>
            Explore by discipline
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '14px' }}>
          {discoveryCategories.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => router.push(cat.href)}
              className="sig-card-light"
              style={{
                padding: '22px',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '14px',
              }}
            >
              <div>
                <div className="sig-mono" style={{ fontSize: '0.75rem', color: '#737B75', fontWeight: 600, marginBottom: '6px' }}>
                  {cat.tag}
                </div>
                <div className="sig-display" style={{ fontSize: '1.15rem', fontWeight: 600, color: '#171B18', marginBottom: '6px' }}>
                  {cat.label}
                </div>
                <div style={{ fontSize: '0.92rem', color: '#555E57', lineHeight: 1.55 }}>{cat.desc}</div>
              </div>
              <ArrowUpRight size={16} color="#555E57" style={{ flexShrink: 0, marginTop: '4px' }} />
            </button>
          ))}
        </div>
      </section>

      {/* Early Career / Fresher Index */}
      <FresherJobsSection onSelectJob={handleSelectFresherJob} />

      <Footer />

      {/* Opportunity Index & Detail Modal */}
      {showOpportunityModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(11, 13, 14, 0.6)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowOpportunityModal(false);
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '760px',
              maxHeight: '88vh',
              overflowY: 'auto',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7E1',
              borderRadius: '16px',
              boxShadow: '0 24px 64px rgba(23,27,24,0.22)',
              padding: '28px',
              color: '#171B18',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '16px',
                borderBottom: '1px solid #E5E7E1',
                marginBottom: '20px',
              }}
            >
              <div>
                <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600, textTransform: 'uppercase' }}>
                  {selectedOpportunity ? `${selectedOpportunity.kind} detail` : 'Opportunity Index'}
                </span>
                <h3 className="sig-display" style={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.02em', marginTop: '2px', color: '#171B18' }}>
                  {selectedOpportunity ? selectedOpportunity.title : 'Browse curated listings'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOpportunityModal(false)}
                aria-label="Close modal"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  border: '1px solid #E5E7E1',
                  backgroundColor: '#FAFAF7',
                  color: '#555E57',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={16} />
              </button>
            </div>

            {selectedOpportunity ? (
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                  <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 10px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#171B18' }}>
                    <Briefcase size={13} /> {selectedOpportunity.org}
                  </span>
                  <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 10px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#171B18' }}>
                    <MapPin size={13} /> {selectedOpportunity.city} ({selectedOpportunity.mode})
                  </span>
                  <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 10px', borderRadius: '7px', backgroundColor: '#C5FF65', color: '#171B18', fontWeight: 700 }}>
                    {inr(selectedOpportunity.pay)}
                    {selectedOpportunity.payUnit === 'month' ? ' / month' : ' prize pool'}
                  </span>
                  <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 10px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#555E57' }}>
                    <Clock size={13} /> Closes {selectedOpportunity.closes}
                  </span>
                </div>

                <div style={{ marginBottom: '22px' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#171B18', marginBottom: '8px' }}>Skills &amp; Stack</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {selectedOpportunity.skills.map((s) => (
                      <span
                        key={s}
                        style={{
                          fontSize: '0.82rem',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          backgroundColor: '#F5F4EF',
                          border: '1px solid #E5E7E1',
                          color: '#171B18',
                        }}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid #E5E7E1' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedOpportunity(null)}
                    className="sig-btn-secondary"
                    style={{ padding: '9px 14px', fontSize: '0.86rem' }}
                  >
                    ← Back to index
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOpportunityModal(false);
                      router.push(selectedOpportunity.kind === 'internship' ? '/internships' : '/jobs');
                    }}
                    className="sig-btn-primary"
                    style={{ padding: '10px 18px', fontSize: '0.88rem' }}
                  >
                    Explore live listings →
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                  {(['all', 'job', 'internship', 'hackathon'] as const).map((kind) => {
                    const active = modalFilterKind === kind;
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setModalFilterKind(kind)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: '1px solid',
                          borderColor: active ? '#171B18' : '#E5E7E1',
                          backgroundColor: active ? '#C5FF65' : '#FAFAF7',
                          color: '#171B18',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          textTransform: 'capitalize',
                          cursor: 'pointer',
                        }}
                      >
                        {kind === 'all' ? 'All' : `${kind}s`}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {filteredOpportunities.map((opp) => (
                    <div
                      key={opp.id}
                      onClick={() => setSelectedOpportunity(opp)}
                      className="sig-card-light"
                      style={{
                        padding: '14px 16px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#171B18' }}>{opp.title}</div>
                        <div style={{ fontSize: '0.84rem', color: '#555E57' }}>
                          {opp.org} · {opp.city} · {opp.mode}
                        </div>
                      </div>
                      <span className="sig-mono" style={{ fontSize: '0.86rem', fontWeight: 700, color: '#171B18' }}>
                        {inr(opp.pay)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
