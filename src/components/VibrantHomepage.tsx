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
import CurvedJobsCarousel from './homepage/CurvedJobsCarousel';
import StackedDiscoverySections from './homepage/StackedDiscoverySections';
import FeatureAdsShowcase from './homepage/FeatureAdsShowcase';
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
    return liveSampleJobs.map((j) => ({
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
        <div style={{ maxWidth: '1320px', width: '100%', margin: '0 auto', padding: '28px 24px 36px' }}>
          <div
            className="sig-hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.15fr 0.85fr',
              gap: '32px',
              alignItems: 'center',
            }}
          >
            {/* Left: Editorial Hero + Bright Interactive Search */}
            <div style={{ minWidth: 0 }}>
              <h1
                className="sig-editorial"
                style={{
                  fontSize: 'clamp(2.4rem, 4.2vw, 3.6rem)',
                  fontWeight: 500,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.05,
                  color: '#F5F5F0',
                  marginBottom: '14px',
                }}
              >
                Opportunity is everywhere.
                <br />
                <em style={{ fontStyle: 'italic', color: '#C5FF65' }}>Find your signal.</em>
              </h1>

              <p
                style={{
                  fontSize: '1rem',
                  color: '#B6BDB6',
                  lineHeight: 1.58,
                  maxWidth: '520px',
                  marginBottom: '20px',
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
              locationFilter={heroLocation}
              onLocationPreset={(loc) => setHeroLocation(loc)}
            />
          </div>
        </div>
      </section>

      {/* ── WARM IVORY BODY (#FAF8F3) ── */}
      {/* Latest Live Jobs — 3D Concave Curved Autoscroll Carousel */}
      <CurvedJobsCarousel
        liveJobs={liveSampleJobs}
        fallbackOpps={OPPORTUNITIES}
        totalJobs={liveTotalJobs}
        isLoading={isLoadingLive}
        isJobSaved={isJobSaved}
        onToggleSave={handleBookmarkLive}
        onFallbackSelect={openDetail}
      />

      {/* Scroll-Driven 3D Stacked Deck: Discovery Tracks + Early Career / Freshers */}
      <StackedDiscoverySections
        categories={discoveryCategories}
        onSelectFresherJob={handleSelectFresherJob}
      />

      {/* Tilted Editorial Promo / Ads Showcase: Resume, ATS, Swipe & Profile */}
      <FeatureAdsShowcase />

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
