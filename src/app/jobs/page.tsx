'use client';

import React, { useState, useMemo, useCallback, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import JobCard from '@/components/jobs/JobCard';
import { JobListing } from '@/data/listingsData';
import { fetchLiveJobs } from '@/lib/api';

function JobsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Initial params from URL
  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedWorkMode, setSelectedWorkMode] = useState<string>('All');
  const [selectedExp, setSelectedExp] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'salary_desc' | 'newest'>('featured');

  // Live Database Dynamic State (No static mock data)
  const [liveJobs, setLiveJobs] = useState<JobListing[]>([]);
  const [totalJobsCount, setTotalJobsCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);
  const [databaseError, setDatabaseError] = useState<string>('');

  // Sync state when URL params change (e.g. from navbar dropdown or navigation)
  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All');
    const q = searchParams.get('q');
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    setDatabaseError('');
    try {
      const res = await fetchLiveJobs({
        search: searchQuery.trim() || undefined,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        workMode: selectedWorkMode !== 'All' ? selectedWorkMode : undefined,
        page: 1,
        limit: 50,
      });

      if (res.error && res.jobs.length === 0) {
        setDatabaseError(res.error);
        setIsLiveConnected(false);
      } else {
        setLiveJobs(res.jobs);
        setTotalJobsCount(res.totalJobs);
        setTotalPages(res.totalPages);
        setCurrentPage(1);
        setIsLiveConnected(true);
      }
    } catch (err: any) {
      setDatabaseError(err?.message || 'Database connection error');
      setIsLiveConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedCategory, selectedWorkMode]);

  const loadMoreJobs = async () => {
    if (isLoadingMore || currentPage >= totalPages) return;
    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      const res = await fetchLiveJobs({
        search: searchQuery.trim() || undefined,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        workMode: selectedWorkMode !== 'All' ? selectedWorkMode : undefined,
        page: nextPage,
        limit: 50,
      });
      if (res.jobs && res.jobs.length > 0) {
        setLiveJobs((prev) => [...prev, ...res.jobs]);
        setCurrentPage(nextPage);
      }
    } catch (e) {
      console.warn('Failed to load more dynamic database jobs:', e);
    } finally {
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const categories: string[] = [
    'All',
    'Engineering & Tech',
    'AI & Data Science',
    'Product & Design',
    'Growth & Marketing',
    'Operations & Finance',
  ];

  const workModes: string[] = ['All', 'Remote', 'Hybrid', 'On-site'];

  const experienceLevels: string[] = [
    'All',
    'Entry Level (0-1 yr)',
    'Mid Level (2-4 yrs)',
    'Senior (5+ yrs)',
    'Lead / Staff',
  ];

  // Dynamic filter and sort logic on live data
  const filteredJobs = useMemo(() => {
    return liveJobs
      .filter((job) => {
        // Category filter: match either inferred category or category keywords
        if (selectedCategory !== 'All') {
          const catLower = selectedCategory.toLowerCase();
          const matchCat = job.category.toLowerCase() === catLower;
          const matchTech = catLower.includes('engineer') && /engineer|developer|architect|tech|software|devops|cloud|security|backend|frontend|fullstack|code|system/.test(`${job.title} ${(job.skills || []).join(' ')}`.toLowerCase());
          const matchAI = catLower.includes('ai') && /data|ai|machine learning|ml|analytics|python|scientist/.test(`${job.title} ${(job.skills || []).join(' ')}`.toLowerCase());
          const matchDesign = catLower.includes('design') && /design|product|ui|ux|creative|visual/.test(`${job.title} ${(job.skills || []).join(' ')}`.toLowerCase());
          const matchGrowth = catLower.includes('growth') && /marketing|growth|sales|seo|content|business dev/.test(`${job.title} ${(job.skills || []).join(' ')}`.toLowerCase());
          const matchOps = catLower.includes('operation') && /finance|operation|account|hr|legal|talent|compliance/.test(`${job.title} ${(job.skills || []).join(' ')}`.toLowerCase());
          if (!matchCat && !matchTech && !matchAI && !matchDesign && !matchGrowth && !matchOps) {
            return false;
          }
        }
        // Work mode filter
        if (selectedWorkMode !== 'All' && job.workMode.toLowerCase() !== selectedWorkMode.toLowerCase()) {
          return false;
        }
        // Experience filter
        if (selectedExp !== 'All' && job.experience.toLowerCase() !== selectedExp.toLowerCase()) {
          return false;
        }
        // Client-side fallback text filtering if needed
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchesTitle = job.title.toLowerCase().includes(query);
          const matchesCompany = job.company.toLowerCase().includes(query);
          const matchesSkills = (job.skills || []).some((s: string) => s.toLowerCase().includes(query));
          const matchesLocation = job.location.toLowerCase().includes(query);
          if (!matchesTitle && !matchesCompany && !matchesSkills && !matchesLocation) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'salary_desc') {
          return b.salaryMin - a.salaryMin;
        }
        if (sortBy === 'newest') {
          return a.postedDate === 'Today' ? -1 : 1;
        }
        // Default: featured first
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
  }, [liveJobs, searchQuery, selectedCategory, selectedWorkMode, selectedExp, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedWorkMode('All');
    setSelectedExp('All');
    setSortBy('featured');
    router.replace('/jobs');
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'All' ||
    selectedWorkMode !== 'All' ||
    selectedExp !== 'All';

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* ── Fixed Floating Skye Navbar ── */}
      <Header
        onOpenJobs={(category) => {
          const cat = category && category !== 'all' ? category : 'All';
          setSelectedCategory(cat);
          if (cat !== 'All') {
            router.push(`/jobs?category=${encodeURIComponent(cat)}`);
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
        onOpenSearch={(q) => setSearchQuery(q || '')}
      />

      {/* ── Main Content Container ── */}
      <main
        style={{
          flex: 1,
          paddingTop: '94px',
          paddingBottom: '60px',
          maxWidth: '1360px',
          width: '100%',
          margin: '0 auto',
          paddingLeft: '24px',
          paddingRight: '24px',
          boxSizing: 'border-box',
        }}
      >
        {/* ── Modern Professional Hero Header ── */}
        <section
          style={{
            position: 'relative',
            background: 'linear-gradient(135deg, #ffffff 0%, #fbfcfe 50%, #f4f8fc 100%)',
            borderRadius: '26px',
            padding: '38px 42px',
            marginBottom: '32px',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 20px 45px -15px rgba(23, 26, 64, 0.06), 0 2px 6px rgba(23, 26, 64, 0.02), inset 0 1px 0 #ffffff',
            overflow: 'hidden',
          }}
        >
          {/* Subtle Ambient Background Lighting */}
          <div
            style={{
              position: 'absolute',
              top: '-60px',
              right: '-60px',
              width: '320px',
              height: '320px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(36, 107, 225, 0.08) 0%, rgba(36, 107, 225, 0) 70%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '-80px',
              left: '20%',
              width: '260px',
              height: '260px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16, 185, 129, 0.06) 0%, rgba(16, 185, 129, 0) 70%)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '28px',
            }}
          >
            {/* Left Content: Title, Badge, Description & Trust Indicators */}
            <div style={{ flex: '1 1 540px', minWidth: '280px' }}>
              {/* Live Signal Badge */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: isLiveConnected ? 'rgba(236, 253, 245, 0.95)' : 'rgba(239, 246, 255, 0.85)',
                  border: `1px solid ${isLiveConnected ? '#a7f3d0' : '#bfdbfe'}`,
                  padding: '5px 12px',
                  borderRadius: '9999px',
                  marginBottom: '14px',
                  backdropFilter: 'blur(8px)',
                }}
              >
                {/* Pulsing Beacon Dot */}
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: isLiveConnected ? '#10b981' : '#3b82f6',
                    display: 'inline-block',
                    animation: 'liveBeacon 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                  }}
                />
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                    color: isLiveConnected ? '#065f46' : '#1d4ed8',
                  }}
                >
                  {isLiveConnected ? 'Live API Connected' : 'Live Job Board'}
                </span>
                <span style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: '#94a3b8' }} />
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>
                  {isLoading ? 'Fetching dynamic jobs...' : `${liveJobs.length} Dynamic Roles Loaded`}
                </span>
              </div>

              {/* Main Headline */}
              <h1
                style={{
                  margin: '0 0 12px',
                  fontSize: 'clamp(1.9rem, 2.8vw, 2.55rem)',
                  fontWeight: 800,
                  color: '#0f172a',
                  letterSpacing: '-0.035em',
                  lineHeight: 1.18,
                  fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                }}
              >
                Explore High-Impact{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0284c7 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block',
                  }}
                >
                  Tech &amp; Growth Roles
                </span>
              </h1>

              {/* Subtitle Description */}
              <p
                style={{
                  margin: '0 0 18px',
                  fontSize: '1.02rem',
                  color: '#475569',
                  maxWidth: '620px',
                  lineHeight: 1.6,
                  fontWeight: 400,
                }}
              >
                Connect with verified startups, scale-ups, and global companies. Discover transparent
                compensation brackets, direct hiring manager contact, and verified employee perks.
              </p>

              {/* Trust Value Badges */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '18px',
                  flexWrap: 'wrap',
                  fontSize: '0.82rem',
                  fontWeight: 500,
                  color: '#64748b',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>100% Verified Salaries</span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>Direct Recruiter Intros</span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>&lt;48h Response Time</span>
                </div>
              </div>
            </div>

            {/* Right Side: Professional Metric KPI Cards */}
            <div
              style={{
                display: 'flex',
                gap: '14px',
                flexWrap: 'wrap',
                alignItems: 'center',
                flex: '0 1 auto',
              }}
            >
              {/* Metric 1 */}
              <div
                className="hero-stat-card"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '18px',
                  padding: '18px 22px',
                  minWidth: '136px',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
                  backdropFilter: 'blur(10px)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: 'linear-gradient(90deg, #2563eb, #38bdf8)',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Open Positions
                  </div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#2563eb', backgroundColor: '#eff6ff', padding: '2px 6px', borderRadius: '6px' }}>
                    Active
                  </span>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e40af', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                  146+
                </div>
                <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600, marginTop: '4px' }}>
                  ▲ 18 added this week
                </div>
              </div>

              {/* Metric 2 */}
              <div
                className="hero-stat-card"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '18px',
                  padding: '18px 22px',
                  minWidth: '136px',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
                  backdropFilter: 'blur(10px)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: 'linear-gradient(90deg, #0f172a, #475569)',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Avg Comp
                  </div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#475569', backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '6px' }}>
                    Median
                  </span>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                  ₹28 LPA
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500, marginTop: '4px' }}>
                  Top offer: ₹65 LPA
                </div>
              </div>

              {/* Metric 3 */}
              <div
                className="hero-stat-card"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '18px',
                  padding: '18px 22px',
                  minWidth: '136px',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
                  backdropFilter: 'blur(10px)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: 'linear-gradient(90deg, #10b981, #34d399)',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Direct Recruiter
                  </div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#059669', backgroundColor: '#ecfdf5', padding: '2px 6px', borderRadius: '6px' }}>
                    Fast Track
                  </span>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#059669', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                  98%
                </div>
                <div style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600, marginTop: '4px' }}>
                  Direct hiring team
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Search & Filter Control Bar ── */}
        <section
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            padding: '20px 24px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
            marginBottom: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {/* Top Row: Search Input + Sort Dropdown */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between' }}>
            {/* Search Input */}
            <div
              style={{
                flex: '1 1 320px',
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                padding: '8px 14px',
                gap: '10px',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Search job titles, companies, or skills (e.g. React, Python, Go)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  width: '100%',
                  fontSize: '0.94rem',
                  color: '#0f172a',
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.9rem' }}
                >
                  ✕
                </button>
              )}
            </div>

            {/* Sort Selector & Clear Filters */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 500 }}>Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    fontSize: '0.88rem',
                    color: '#0f172a',
                    fontWeight: 600,
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="featured">Featured & Recommended</option>
                  <option value="salary_desc">Highest Salary</option>
                  <option value="newest">Recently Posted</option>
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  style={{
                    backgroundColor: '#fee2e2',
                    color: '#b91c1c',
                    border: '1px solid #fca5a5',
                    borderRadius: '10px',
                    padding: '8px 14px',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  Reset Filters ✕
                </button>
              )}
            </div>
          </div>

          {/* Bottom Row: Category Pills + WorkMode + Experience */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Category Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginRight: '4px' }}>
                Category:
              </span>
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '9999px',
                      border: '1px solid',
                      borderColor: isSelected ? '#246BE1' : '#e2e8f0',
                      backgroundColor: isSelected ? '#246BE1' : '#f8fafc',
                      color: isSelected ? '#ffffff' : '#334155',
                      fontSize: '0.84rem',
                      fontWeight: isSelected ? 600 : 500,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Secondary Row: Work Mode & Experience Level Dropdowns */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', paddingTop: '4px' }}>
              {/* Work Mode */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Work Mode:</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {workModes.map((mode) => {
                    const isSelected = selectedWorkMode === mode;
                    return (
                      <button
                        key={mode}
                        onClick={() => setSelectedWorkMode(mode)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '8px',
                          border: '1px solid',
                          borderColor: isSelected ? '#171A40' : '#e2e8f0',
                          backgroundColor: isSelected ? '#171A40' : '#ffffff',
                          color: isSelected ? '#ffffff' : '#475569',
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
              </div>

              {/* Experience Level */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Experience:</span>
                <select
                  value={selectedExp}
                  onChange={(e) => setSelectedExp(e.target.value)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    fontSize: '0.82rem',
                    color: '#334155',
                    fontWeight: 500,
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {experienceLevels.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
              </div>

              {/* Results count indicator */}
              <div style={{ marginLeft: 'auto', fontSize: '0.86rem', color: '#64748b', fontWeight: 500 }}>
                Showing <strong style={{ color: '#0f172a' }}>{filteredJobs.length}</strong> of{' '}
                <strong style={{ color: '#ff7700' }}>{(totalJobsCount || 8804).toLocaleString()}</strong> available roles
              </div>
            </div>
          </div>
        </section>

        {/* ── Dynamic Jobs Grid ── */}
        {databaseError && !isLoading ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '60px 24px',
              textAlign: 'center',
              border: '1px solid #fed7aa',
              boxShadow: '0 4px 20px rgba(255, 119, 0, 0.06)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div style={{ fontSize: '2rem' }}>⚡</div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
              Connecting to Live Database
            </h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b', maxWidth: '480px' }}>
              The production database server is waking up. Click below to refresh live roles.
            </p>
            <button
              type="button"
              onClick={loadJobs}
              style={{
                backgroundColor: '#ff7700',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '11px 26px',
                fontSize: '0.92rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(255, 119, 0, 0.3)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ea580c')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ff7700')}
            >
              Retry Database Query
            </button>
          </div>
        ) : isLoading ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '90px 24px',
              textAlign: 'center',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '16px',
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                border: '3.5px solid #e2e8f0',
                borderTopColor: '#ff7700',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 750, color: '#0f172a' }}>
                Querying Live Database...
              </div>
              <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '4px' }}>
                Fetching dynamic roles from production backend
              </div>
            </div>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '60px 24px',
              textAlign: 'center',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#334155' }}>
              No roles found in database
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
              No live roles match the selected filter criteria in the database.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                style={{
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '9px 20px',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginTop: '6px',
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
              gap: '20px',
            }}
          >
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onSelect={(selected) => router.push(`/jobs/${selected.id}`)}
              />
            ))}

            {/* Load More Roles Button */}
            {currentPage < totalPages && (
              <div
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: '36px 0 16px',
                }}
              >
                <button
                  type="button"
                  onClick={loadMoreJobs}
                  disabled={isLoadingMore}
                  style={{
                    backgroundColor: '#ff7700',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '14px',
                    padding: '14px 34px',
                    fontSize: '0.96rem',
                    fontWeight: 750,
                    cursor: isLoadingMore ? 'not-allowed' : 'pointer',
                    boxShadow: '0 6px 20px rgba(255, 119, 0, 0.3)',
                    transition: 'all 0.2s ease',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    opacity: isLoadingMore ? 0.75 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!isLoadingMore) (e.currentTarget.style.backgroundColor = '#e06600');
                  }}
                  onMouseLeave={(e) => {
                    if (!isLoadingMore) (e.currentTarget.style.backgroundColor = '#ff7700');
                  }}
                >
                  {isLoadingMore ? (
                    <>
                      <div
                        style={{
                          width: '18px',
                          height: '18px',
                          border: '2px solid #ffffff',
                          borderTopColor: 'transparent',
                          borderRadius: '50%',
                          animation: 'spin 0.8s linear infinite',
                        }}
                      />
                      <span>Loading More Roles...</span>
                    </>
                  ) : (
                    <>
                      <span>Load More Roles</span>
                      <span
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.25)',
                          padding: '3px 9px',
                          borderRadius: '10px',
                          fontSize: '0.84rem',
                          fontWeight: 700,
                        }}
                      >
                        +{Math.min(100, (totalJobsCount || 8804) - filteredJobs.length)}
                      </span>
                    </>
                  )}
                </button>
                <div style={{ marginTop: '10px', fontSize: '0.84rem', color: '#64748b' }}>
                  Showing {filteredJobs.length} of {(totalJobsCount || 8804).toLocaleString()} total positions
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Standard Clean Footer ── */}
      <Footer />
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div style={{ padding: '100px', textAlign: 'center' }}>Loading Jobs...</div>}>
      <JobsContent />
    </Suspense>
  );
}
