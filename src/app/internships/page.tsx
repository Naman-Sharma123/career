'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import InternshipCard from '@/components/internships/InternshipCard';
import { DYNAMIC_INTERNSHIPS, InternshipListing } from '@/data/listingsData';

function InternshipsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Initial params from URL
  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedWorkMode, setSelectedWorkMode] = useState<string>('All');
  const [selectedDuration, setSelectedDuration] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'stipend_desc' | 'newest'>('featured');

  // Sync state when URL params change (e.g. from navbar dropdown or navigation)
  React.useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All');
    const q = searchParams.get('q');
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  const categories: string[] = [
    'All',
    'Engineering & Tech',
    'AI & Data Science',
    'Product & Design',
    'Growth & Marketing',
  ];

  const workModes: string[] = ['All', 'Remote', 'Hybrid', 'On-site'];

  const durations: string[] = ['All', '3 Months', '4 Months', '6 Months'];

  // Dynamic filter and sort logic
  const filteredInternships = useMemo(() => {
    return DYNAMIC_INTERNSHIPS.filter((intern) => {
      // Category filter
      if (selectedCategory !== 'All' && intern.category !== selectedCategory) {
        return false;
      }
      // Work mode filter
      if (selectedWorkMode !== 'All' && intern.workMode !== selectedWorkMode) {
        return false;
      }
      // Duration filter
      if (selectedDuration !== 'All' && !intern.duration.includes(selectedDuration)) {
        return false;
      }
      // Text search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = intern.title.toLowerCase().includes(query);
        const matchesCompany = intern.company.toLowerCase().includes(query);
        const matchesSkills = intern.skills.some((s) => s.toLowerCase().includes(query));
        const matchesLocation = intern.location.toLowerCase().includes(query);
        const matchesCohort = intern.cohort.toLowerCase().includes(query);
        if (!matchesTitle && !matchesCompany && !matchesSkills && !matchesLocation && !matchesCohort) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'stipend_desc') {
        return b.stipendMin - a.stipendMin;
      }
      if (sortBy === 'newest') {
        return a.postedDate === 'Today' ? -1 : 1;
      }
      // Default: featured first
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
  }, [searchQuery, selectedCategory, selectedWorkMode, selectedDuration, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedWorkMode('All');
    setSelectedDuration('All');
    setSortBy('featured');
    router.replace('/internships');
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'All' ||
    selectedWorkMode !== 'All' ||
    selectedDuration !== 'All';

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
          if (category && category !== 'all') {
            router.push(`/jobs?category=${encodeURIComponent(category)}`);
          } else {
            router.push('/jobs');
          }
        }}
        onOpenInternships={(category) => {
          const cat = category && category !== 'all' ? category : 'All';
          setSelectedCategory(cat);
          if (cat !== 'All') {
            router.push(`/internships?category=${encodeURIComponent(cat)}`);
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
            background: 'linear-gradient(135deg, #ffffff 0%, #fbfcfe 50%, #f2faf6 100%)',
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
              background: 'radial-gradient(circle, rgba(16, 185, 129, 0.09) 0%, rgba(16, 185, 129, 0) 70%)',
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
              background: 'radial-gradient(circle, rgba(36, 107, 225, 0.06) 0%, rgba(36, 107, 225, 0) 70%)',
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
                  backgroundColor: 'rgba(236, 253, 245, 0.85)',
                  border: '1px solid rgba(167, 243, 208, 0.8)',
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
                    backgroundColor: '#10b981',
                    display: 'inline-block',
                    animation: 'liveBeacon 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                  }}
                />
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                    color: '#059669',
                  }}
                >
                  Summer &amp; Winter 2026 Cohorts
                </span>
                <span style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: '#94a3b8' }} />
                <span style={{ fontSize: '0.82rem', fontWeight: 500, color: '#64748b' }}>
                  High PPO Conversion • Mentorship Tracks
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
                Launch Your Career with{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg, #059669 0%, #10b981 55%, #0284c7 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block',
                  }}
                >
                  Premier Internships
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
                Gain hands-on industry experience building production software, training frontier models,
                and designing modern products with top engineering teams.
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
                  <span>Guaranteed Paid Stipends</span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>1-on-1 Senior Mentorship</span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>Full-Time PPO Pathways</span>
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
                    background: 'linear-gradient(90deg, #10b981, #34d399)',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Top Stipend
                  </div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#059669', backgroundColor: '#ecfdf5', padding: '2px 6px', borderRadius: '6px' }}>
                    Monthly
                  </span>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#059669', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                  ₹60k/mo
                </div>
                <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600, marginTop: '4px' }}>
                  ▲ Avg: ₹35k/mo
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
                    background: 'linear-gradient(90deg, #2563eb, #38bdf8)',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    PPO Rate
                  </div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#2563eb', backgroundColor: '#eff6ff', padding: '2px 6px', borderRadius: '6px' }}>
                    Conversion
                  </span>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#2563eb', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                  82%
                </div>
                <div style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: 500, marginTop: '4px' }}>
                  Receive full-time offers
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
                    background: 'linear-gradient(90deg, #0f172a, #475569)',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Paid Placements
                  </div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#0f172a', backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '6px' }}>
                    Verified
                  </span>
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                  100%
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginTop: '4px' }}>
                  Zero unpaid roles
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
                placeholder="Search internships by role, company, or stack (e.g. React, PyTorch, Go)..."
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
                  <option value="featured">Recommended Tracks</option>
                  <option value="stipend_desc">Highest Monthly Stipend</option>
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

          {/* Bottom Row: Track Pills + WorkMode + Duration */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Category Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginRight: '4px' }}>
                Track:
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
                      borderColor: isSelected ? '#10b981' : '#e2e8f0',
                      backgroundColor: isSelected ? '#10b981' : '#f8fafc',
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

            {/* Secondary Row: Work Mode & Duration */}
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

              {/* Duration */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Duration:</span>
                <select
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(e.target.value)}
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
                  {durations.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {/* Results count indicator */}
              <div style={{ marginLeft: 'auto', fontSize: '0.86rem', color: '#64748b', fontWeight: 500 }}>
                Showing <strong style={{ color: '#0f172a' }}>{filteredInternships.length}</strong> active programs
              </div>
            </div>
          </div>
        </section>

        {/* ── Dynamic Internships Grid ── */}
        {filteredInternships.length === 0 ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '60px 24px',
              textAlign: 'center',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🎓</div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.3rem', fontWeight: 700, color: '#0f172a' }}>
              No internships matching your active filters
            </h3>
            <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: '0.96rem' }}>
              Try clearing duration filters or selecting 'All' tracks to see all open internship cohorts.
            </p>
            <button
              onClick={clearFilters}
              style={{
                backgroundColor: '#171A40',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 20px',
                fontSize: '0.92rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
              gap: '20px',
            }}
          >
            {filteredInternships.map((internship) => (
              <InternshipCard
                key={internship.id}
                internship={internship}
                onSelect={(selected) => router.push(`/internships/${selected.id}`)}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Standard Clean Footer ── */}
      <Footer />
    </div>
  );
}

export default function InternshipsPage() {
  return (
    <Suspense fallback={<div style={{ padding: '100px', textAlign: 'center' }}>Loading Internships...</div>}>
      <InternshipsContent />
    </Suspense>
  );
}
