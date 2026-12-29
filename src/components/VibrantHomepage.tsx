'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  MapPin,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  X,
  Briefcase,
  Clock,
  FileText,
  Sparkles,
  BarChart3,
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import SearchSuggestionsDropdown from './SearchSuggestionsDropdown';
import FresherJobsSection, { FresherJob } from './homepage/FresherJobsSection';
import CurvedJobsCarousel from './homepage/CurvedJobsCarousel';
import StackedDiscoverySections from './homepage/StackedDiscoverySections';
import FeatureAdsShowcase from './homepage/FeatureAdsShowcase';
import OpportunityRadar from './signal/OpportunityRadar';
import JobCard from './jobs/JobCard';
import { OPPORTUNITIES } from '@/lib/data';
import { applyBoard, emptyState, inr } from '@/lib/board';
import { fetchJobFacets, fetchLiveJobs, getCachedJobFacets, getCachedJobs } from '@/lib/api';
import { useAuth } from '@/components/authentations';
import type { BoardState, Kind, Opportunity } from '@/lib/types';
import type { JobListing } from '@/data/listingsData';

interface VibrantHomepageProps {
  onReplayIntro: () => void;
  showNavbar?: boolean;
}

const QUICK_SUGGESTIONS = ['Product Manager', 'Software Engineer', 'Data Analyst', 'UX Designer', 'Marketing'];

const HERO_FEATURES = [
  {
    href: '/discover',
    title: 'Discover jobs',
    desc: 'Explore curated opportunities for your goals.',
    icon: Search,
  },
  {
    href: '/resume',
    title: 'Build your resume',
    desc: 'Create a standout resume that gets noticed.',
    icon: FileText,
  },
  {
    href: '/ats',
    title: 'Check your fit',
    desc: 'See how well you match each role.',
    icon: Sparkles,
  },
  {
    href: '/applications',
    title: 'Track applications',
    desc: 'Stay on top of your job search in one place.',
    icon: BarChart3,
  },
];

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

const NON_ENGLISH_MARKER_RX =
  /\((?:m\/w\/d|f\/m\/d|w\/m\/d|m\/f\/d|h\/f|all genders?)\)|\b(?:werkstudent|praktikum|referent|mitarbeiter|kaufmann|ingenieur|entwickler|berater|sachbearbeiter|projektleiter|buchhalter|vertrieb|geschäftsführer|abteilung|stagiaire|alternance|ingénieur|développeur|medewerker)\b/i;

function isEnglishFriendlyRole(job: JobListing): boolean {
  const title = (job.title || '').trim();
  if (!title || title.length > 52) return false;
  if (NON_ENGLISH_MARKER_RX.test(title)) return false;
  // Reject predominantly non-Latin titles (Cyrillic, CJK, Arabic, Hebrew, etc.)
  if (/[\u0400-\u04FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0600-\u06FF\u0590-\u05FF]/.test(title)) {
    return false;
  }
  // Skip titles stuffed with pipe/promo spam (e.g. "Fully Remote | Upto $20/hr Part-time")
  if (/\|/.test(title)) return false;
  return true;
}

function getHubBucket(location: string): string {
  const l = (location || '').toLowerCase();
  if (/india|bengaluru|bangalore|hyderabad|pune|mumbai|delhi|noida|gurugram|gurgaon|chennai|kolkata/.test(l)) return 'India';
  if (/new york|\bnyc\b/.test(l)) return 'New York';
  if (/sydney|melbourne|australia/.test(l)) return 'Sydney';
  if (/london|united kingdom|\buk\b|manchester|edinburgh|cambridge|bristol/.test(l)) return 'UK';
  if (/united states|\busa\b|san francisco|seattle|austin|boston|chicago|california|texas|remote/.test(l)) return 'US';
  return 'Other';
}

function mixEnglishHubJobs(jobs: JobListing[]): JobListing[] {
  const english = jobs.filter(isEnglishFriendlyRole);
  const buckets: Record<string, JobListing[]> = {
    India: [],
    'New York': [],
    UK: [],
    Sydney: [],
    US: [],
    Other: [],
  };
  const seen = new Set<string>();
  for (const j of english) {
    const key = `${j.company.toLowerCase()}|${j.title.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    buckets[getHubBucket(j.location)].push(j);
  }
  // Round-robin pick so India, New York, UK, Sydney, and US are ALL visibly represented!
  const order = ['India', 'New York', 'UK', 'Sydney', 'US', 'Other'];
  const result: JobListing[] = [];
  let added = true;
  let round = 0;
  while (added && result.length < 80) {
    added = false;
    for (const k of order) {
      const item = buckets[k][round];
      if (item) {
        result.push(item);
        added = true;
      }
    }
    round += 1;
  }
  return result;
}

export default function VibrantHomepage({ showNavbar = true }: VibrantHomepageProps) {
  const router = useRouter();
  const { user, isJobSaved, toggleSaveJob, openAuthModal } = useAuth();

  const [showOpportunityModal, setShowOpportunityModal] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [modalFilterKind, setModalFilterKind] = useState<Kind | 'all'>('all');

  const [heroSearch, setHeroSearch] = useState('');
  const [heroLocation, setHeroLocation] = useState('');
  const [heroWorkMode, setHeroWorkMode] = useState<'All' | 'Remote' | 'Hybrid' | 'On-site'>('All');
  const [heroSearchFocused, setHeroSearchFocused] = useState(false);
  const [heroLocFocused, setHeroLocFocused] = useState(false);

  const [liveTotalJobs, setLiveTotalJobs] = useState<number | null>(null);
  const [liveSampleJobs, setLiveSampleJobs] = useState<JobListing[]>([]);
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    const cachedFacets = getCachedJobFacets();
    if (cachedFacets?.totalJobs) setLiveTotalJobs(cachedFacets.totalJobs);

    const cachedHub = getCachedJobs({ locations: ENGLISH_HUB_LOCATIONS, limit: 80, sort: 'newest' });
    if (cachedHub && cachedHub.jobs.length > 0) {
      setLiveSampleJobs(mixEnglishHubJobs(cachedHub.jobs));
      setIsLoadingLive(false);
    } else {
      const cachedDefault = getCachedJobs({ limit: 80, sort: 'newest' });
      if (cachedDefault && cachedDefault.jobs.length > 0) {
        setLiveTotalJobs(cachedDefault.totalJobs);
        setLiveSampleJobs(mixEnglishHubJobs(cachedDefault.jobs));
        setIsLoadingLive(false);
      }
    }

    (async () => {
      try {
        // Fetch true DB total + newest balanced English-hub jobs (India, UK, US, New York, Sydney)
        const [facetsRes, hubRes, indiaRes, sydneyRes, ukRes] = await Promise.all([
          fetchJobFacets().catch(() => null),
          fetchLiveJobs({ locations: ENGLISH_HUB_LOCATIONS, limit: 80, sort: 'newest' }).catch(() => null),
          fetchLiveJobs({ locations: ['India'], limit: 20, sort: 'newest' }).catch(() => null),
          fetchLiveJobs({ locations: ['Sydney'], limit: 15, sort: 'newest' }).catch(() => null),
          fetchLiveJobs({ locations: ['London', 'United Kingdom'], limit: 15, sort: 'newest' }).catch(() => null),
        ]);
        if (!mounted) return;
        if (facetsRes?.totalJobs) {
          setLiveTotalJobs(facetsRes.totalJobs);
        } else if (hubRes?.totalJobs) {
          setLiveTotalJobs(hubRes.totalJobs);
        }
        const combined = [
          ...(indiaRes?.jobs || []),
          ...(sydneyRes?.jobs || []),
          ...(ukRes?.jobs || []),
          ...(hubRes?.jobs || []),
        ];
        if (combined.length > 0) {
          setLiveSampleJobs(mixEnglishHubJobs(combined));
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

  const navigateHeroSearch = (overrides?: { q?: string; loc?: string; mode?: 'All' | 'Remote' | 'Hybrid' | 'On-site' }) => {
    const q = (overrides?.q !== undefined ? overrides.q : heroSearch).trim();
    const loc = (overrides?.loc !== undefined ? overrides.loc : heroLocation).trim();
    const mode = overrides?.mode ?? heroWorkMode;
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (loc) params.set('locations', loc);
    if (mode !== 'All') params.set('workMode', mode);
    const qs = params.toString();
    router.push(qs ? `/jobs?${qs}` : '/jobs');
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateHeroSearch();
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
    <div className="sig-paper-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', color: '#171B18' }}>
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
      <section
        style={{
          width: '100%',
          backgroundColor: '#0B0D0E',
          color: '#F5F5F0',
          position: 'relative',
          zIndex: 20,
        }}
      >
        {/* Background clip wrapper so SVG wave stays trimmed while search suggestions can overflow freely */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
        {/* Crossing Luminous Lime Wave Horizon */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '76px',
            pointerEvents: 'none',
            display: 'block',
          }}
        >
          <defs>
            <linearGradient id="skyeWaveFillMain" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9CEB34" stopOpacity="0.26" />
              <stop offset="50%" stopColor="#6EA822" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#0B0D0E" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="skyeWaveFillSide" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#B8FF4D" stopOpacity="0.18" />
              <stop offset="65%" stopColor="#4F7D18" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#0B0D0E" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="skyeWaveStrokeA" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9CEB34" stopOpacity="0" />
              <stop offset="28%" stopColor="#C5FF65" stopOpacity="0.62" />
              <stop offset="48%" stopColor="#E4FF9A" stopOpacity="0.88" />
              <stop offset="72%" stopColor="#8EDB2E" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#8EDB2E" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="skyeWaveStrokeB" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9CEB34" stopOpacity="0.1" />
              <stop offset="22%" stopColor="#A9F542" stopOpacity="0.36" />
              <stop offset="56%" stopColor="#6EA822" stopOpacity="0.08" />
              <stop offset="78%" stopColor="#C5FF65" stopOpacity="0.54" />
              <stop offset="93%" stopColor="#E4FF9A" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#A9F542" stopOpacity="0.16" />
            </linearGradient>
            <filter id="skyeGlowSoft" x="-10%" y="-80%" width="120%" height="260%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
            <filter id="skyeGlowTight" x="-10%" y="-80%" width="120%" height="260%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>

          {/* Soft volumetric gradient fills under both curves */}
          <path
            d="M 240 160 C 440 158, 540 86, 700 86 C 860 86, 990 152, 1200 160 Z"
            fill="url(#skyeWaveFillMain)"
          />
          <path
            d="M -20 76 C 160 128, 310 156, 520 160 L -20 160 Z"
            fill="url(#skyeWaveFillSide)"
          />
          <path
            d="M 1030 160 C 1180 148, 1300 94, 1460 54 L 1460 160 Z"
            fill="url(#skyeWaveFillSide)"
          />

          {/* Wide soft bloom strokes */}
          <path
            d="M 180 159 C 390 157, 535 86, 700 86 C 865 86, 995 151, 1240 159"
            fill="none"
            stroke="url(#skyeWaveStrokeA)"
            strokeWidth="10"
            opacity="0.4"
            filter="url(#skyeGlowSoft)"
          />
          <path
            d="M -20 78 C 155 126, 315 156, 515 159"
            fill="none"
            stroke="url(#skyeWaveStrokeB)"
            strokeWidth="8"
            opacity="0.34"
            filter="url(#skyeGlowSoft)"
          />
          <path
            d="M 1035 159 C 1175 142, 1305 92, 1460 52"
            fill="none"
            stroke="url(#skyeWaveStrokeB)"
            strokeWidth="8"
            opacity="0.38"
            filter="url(#skyeGlowSoft)"
          />

          {/* Tight glowing halo */}
          <path
            d="M 190 159 C 405 157, 535 86, 700 86 C 865 86, 995 151, 1230 159"
            fill="none"
            stroke="url(#skyeWaveStrokeA)"
            strokeWidth="3"
            opacity="0.78"
            filter="url(#skyeGlowTight)"
          />
          <path
            d="M 1040 159 C 1180 141, 1305 91, 1460 52"
            fill="none"
            stroke="url(#skyeWaveStrokeB)"
            strokeWidth="2.4"
            opacity="0.78"
            filter="url(#skyeGlowTight)"
          />

          {/* Razor-sharp luminous crest lines */}
          <path
            d="M 190 159 C 405 157, 535 86, 700 86 C 865 86, 995 151, 1230 159"
            fill="none"
            stroke="url(#skyeWaveStrokeA)"
            strokeWidth="1.3"
          />
          <path
            d="M -20 78 C 155 126, 315 156, 515 159"
            fill="none"
            stroke="url(#skyeWaveStrokeB)"
            strokeWidth="1.1"
          />
          <path
            d="M 1040 159 C 1180 141, 1305 91, 1460 52"
            fill="none"
            stroke="url(#skyeWaveStrokeB)"
            strokeWidth="1.3"
          />
        </svg>
        </div>

        <div
          className="sig-hero-inner"
          style={{
            maxWidth: '1320px',
            width: '100%',
            margin: '0 auto',
            padding: '54px 24px 62px',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <div
            className="sig-hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.12fr) minmax(0, 0.88fr)',
              gap: '48px',
              alignItems: 'center',
            }}
          >
            {/* Left: Editorial Hero + Dark Integrated Search */}
            <div style={{ minWidth: 0 }}>
              <h1
                className="sig-editorial sig-hero-title"
                style={{
                  fontSize: 'clamp(2.85rem, 5.2vw, 4.45rem)',
                  fontWeight: 500,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.02,
                  color: '#F5F5F0',
                  marginBottom: '18px',
                }}
              >
                Opportunity is everywhere.
                <br />
                <em style={{ fontStyle: 'italic', color: '#C5FF65' }}>Find your signal.</em>
              </h1>

              <p
                className="sig-hero-sub"
                style={{
                  fontSize: '1.08rem',
                  color: '#B6BDB6',
                  lineHeight: 1.55,
                  maxWidth: '480px',
                  marginBottom: '30px',
                  fontWeight: 400,
                }}
              >
                Discover opportunities worth your next move.
              </p>

              {/* Dark Charcoal Integrated Search Bar */}
              <form
                onSubmit={handleHeroSearchSubmit}
                className="sig-hero-search-form"
                style={{
                  backgroundColor: '#121516',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '14px',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  maxWidth: '610px',
                }}
              >
                <label
                  className="sig-hero-field"
                  style={{
                    flex: '1.35 1 200px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    minWidth: 0,
                    position: 'relative',
                  }}
                >
                  <Search size={16} color="#9BA49C" style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    onFocus={() => setHeroSearchFocused(true)}
                    onBlur={() => setTimeout(() => setHeroSearchFocused(false), 120)}
                    placeholder="Job title, skill, or company"
                    aria-label="Job title, skill, or company"
                    autoComplete="off"
                    style={{
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      color: '#F5F5F0',
                      fontSize: '0.94rem',
                      width: '100%',
                    }}
                  />
                  <SearchSuggestionsDropdown
                    query={heroSearch}
                    visible={heroSearchFocused}
                    mode="jobs"
                    theme="dark"
                    onSelectSuggestion={(val) => {
                      setHeroSearch(val);
                      setHeroSearchFocused(false);
                      navigateHeroSearch({ q: val });
                    }}
                    onClose={() => setHeroSearchFocused(false)}
                  />
                </label>

                <span
                  className="sig-hide-mobile"
                  aria-hidden="true"
                  style={{ width: '1px', height: '24px', backgroundColor: 'rgba(255,255,255,0.12)', flexShrink: 0 }}
                />

                <label
                  className="sig-hero-field"
                  style={{
                    flex: '0.85 1 135px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    minWidth: 0,
                    position: 'relative',
                  }}
                >
                  <MapPin size={15} color="#9BA49C" style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    value={heroLocation}
                    onChange={(e) => setHeroLocation(e.target.value)}
                    onFocus={() => setHeroLocFocused(true)}
                    onBlur={() => setTimeout(() => setHeroLocFocused(false), 120)}
                    placeholder="Location"
                    aria-label="Location"
                    autoComplete="off"
                    style={{
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      color: '#F5F5F0',
                      fontSize: '0.94rem',
                      width: '100%',
                    }}
                  />
                  <SearchSuggestionsDropdown
                    query={heroLocation}
                    visible={heroLocFocused}
                    mode="location"
                    theme="dark"
                    onSelectSuggestion={(val) => {
                      setHeroLocation(val);
                      setHeroLocFocused(false);
                    }}
                    onClose={() => setHeroLocFocused(false)}
                  />
                </label>

                <button
                  type="submit"
                  className="sig-hero-submit"
                  style={{
                    padding: '12px 20px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#C5FF65',
                    color: '#0B0D0E',
                    fontSize: '0.92rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Find jobs <ArrowRight size={15} />
                </button>
              </form>

              {/* Work Mode Row */}
              <div
                className="sig-workmode-row"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '18px',
                }}
              >
                <span className="sig-workmode-label" style={{ fontSize: '0.82rem', color: '#8D968E', marginRight: '4px' }}>
                  Work mode:
                </span>
                {(['All', 'Remote', 'Hybrid', 'On-site'] as const).map((mode) => {
                  const active = heroWorkMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      className="sig-workmode-pill"
                      onClick={() => setHeroWorkMode(mode)}
                      aria-pressed={active}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '999px',
                        border: '1px solid',
                        borderColor: active ? '#C5FF65' : 'rgba(255,255,255,0.16)',
                        backgroundColor: active ? '#C5FF65' : 'transparent',
                        color: active ? '#0B0D0E' : '#E2E6E2',
                        fontSize: '0.8rem',
                        fontWeight: active ? 700 : 500,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>

              {/* Popular Searches Row */}
              <div
                className="sig-hide-mobile"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '12px',
                  fontSize: '0.82rem',
                }}
              >
                <span style={{ color: '#8D968E', marginRight: '4px' }}>Popular:</span>
                {QUICK_SUGGESTIONS.map((tag, idx) => (
                  <React.Fragment key={tag}>
                    <button
                      type="button"
                      onClick={() => navigateHeroSearch({ q: tag })}
                      style={{
                        border: 'none',
                        background: 'none',
                        padding: 0,
                        color: '#C7CEC6',
                        fontSize: '0.82rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = '#C5FF65')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = '#C7CEC6')}
                    >
                      {tag}
                    </button>
                    {idx < QUICK_SUGGESTIONS.length - 1 && (
                      <span aria-hidden="true" style={{ color: '#4B524C' }}>
                        •
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Right: Refined Signal Radar */}
            <OpportunityRadar
              opportunities={radarOpportunities}
              onSelectOpportunity={openDetail}
              totalAvailable={liveTotalJobs ?? OPPORTUNITIES.length}
              locationFilter={heroLocation}
              onLocationPreset={(loc) => setHeroLocation(loc)}
              isJobSaved={isJobSaved}
              onToggleSave={handleBookmarkLive}
            />
          </div>
        </div>
      </section>

      {/* ── CLEAN FEATURE STRIP ── */}
      <section
        aria-label="Platform features"
        className="sig-hide-mobile"
        style={{
          width: '100%',
          backgroundColor: '#0E1112',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div
          className="sig-feature-strip"
          style={{
            maxWidth: '1320px',
            margin: '0 auto',
            padding: '0 24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          }}
        >
          {HERO_FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.href}
                href={feat.href}
                className="sig-feature-item"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '14px',
                  padding: '24px 20px',
                  paddingLeft: idx === 0 ? 0 : '22px',
                  borderLeft: idx === 0 ? 'none' : '1px solid rgba(255,255,255,0.08)',
                  color: '#F5F5F0',
                  transition: 'background-color 0.16s ease',
                }}
              >
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '9px',
                    backgroundColor: 'rgba(197,255,101,0.1)',
                    border: '1px solid rgba(197,255,101,0.28)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}
                >
                  <Icon size={16} color="#C5FF65" />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#F5F5F0', marginBottom: '3px' }}>
                    {feat.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#9BA49C', lineHeight: 1.45 }}>
                    {feat.desc}
                  </div>
                </div>
              </Link>
            );
          })}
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
        liveJobs={liveSampleJobs}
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
