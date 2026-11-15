'use client';

import React, { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import InternshipCard from '@/components/internships/InternshipCard';
import { InternshipListing, JobListing } from '@/data/listingsData';
import { fetchLiveJobs } from '@/lib/api';

function mapJobToInternship(job: JobListing, index: number): InternshipListing {
  const durations = ['3 Months', '4 Months', '6 Months'];
  const cohorts = ['Summer 2026 Cohort', 'Fall 2026 Cohort', 'Winter 2026 Track'];
  const title = job.title.toLowerCase().includes('intern')
    ? job.title
    : `${job.title} Intern`;

  return {
    id: job.id,
    title,
    company: job.company,
    companyInitials: job.companyInitials,
    logoColor: job.logoColor,
    category: job.category,
    location: job.location,
    workMode: job.workMode,
    duration: durations[index % durations.length],
    stipend: job.salary && !job.salary.includes('/ yr') ? job.salary : '₹35,000 - ₹55,000 / month',
    stipendMin: 35000,
    eligibility: 'Pre-final & Final Year Students',
    skills: job.skills,
    postedDate: job.postedDate,
    applicants: job.applicants,
    featured: job.featured,
    cohort: cohorts[index % cohorts.length],
    description: job.description,
    responsibilities: job.responsibilities,
    requirements: job.requirements,
    perks: job.perks,
  };
}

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

  // Dynamic live database internships state
  const [liveInternships, setLiveInternships] = useState<InternshipListing[]>([]);
  const [totalDatabaseCount, setTotalDatabaseCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [databaseError, setDatabaseError] = useState<string>('');

  // Sync state when URL params change
  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All');
    const q = searchParams.get('q');
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  const loadInternships = useCallback(async () => {
    setIsLoading(true);
    setDatabaseError('');
    try {
      const res = await fetchLiveJobs({
        search: searchQuery.trim() ? `${searchQuery.trim()} intern` : 'intern',
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        workMode: selectedWorkMode !== 'All' ? selectedWorkMode : undefined,
        limit: 60,
      });

      if (res.error && res.jobs.length === 0) {
        setDatabaseError(res.error);
      } else {
        const mapped = res.jobs.map(mapJobToInternship);
        setLiveInternships(mapped);
        setTotalDatabaseCount(res.totalJobs);
      }
    } catch (err: any) {
      setDatabaseError(err?.message || 'Failed to query database');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedCategory, selectedWorkMode]);

  useEffect(() => {
    loadInternships();
  }, [loadInternships]);

  const categories: string[] = [
    'All',
    'Engineering & Tech',
    'AI & Data Science',
    'Product & Design',
    'Growth & Marketing',
  ];

  const workModes: string[] = ['All', 'Remote', 'Hybrid', 'On-site'];
  const durations: string[] = ['All', '3 Months', '4 Months', '6 Months'];

  // Dynamic filter and sort logic on live database results
  const filteredInternships = useMemo(() => {
    return liveInternships
      .filter((intern) => {
        // Category filter: match either inferred category or category keywords
        if (selectedCategory !== 'All') {
          const catLower = selectedCategory.toLowerCase();
          const matchCat = intern.category.toLowerCase() === catLower;
          const matchTech = catLower.includes('engineer') && /engineer|developer|architect|tech|software|devops|cloud|security|backend|frontend|fullstack|code|system/.test(`${intern.title} ${(intern.skills || []).join(' ')}`.toLowerCase());
          const matchAI = catLower.includes('ai') && /data|ai|machine learning|ml|analytics|python|scientist/.test(`${intern.title} ${(intern.skills || []).join(' ')}`.toLowerCase());
          const matchDesign = catLower.includes('design') && /design|product|ui|ux|creative|visual/.test(`${intern.title} ${(intern.skills || []).join(' ')}`.toLowerCase());
          const matchGrowth = catLower.includes('growth') && /marketing|growth|sales|seo|content|business dev/.test(`${intern.title} ${(intern.skills || []).join(' ')}`.toLowerCase());
          if (!matchCat && !matchTech && !matchAI && !matchDesign && !matchGrowth) {
            return false;
          }
        }
        // Work mode filter
        if (selectedWorkMode !== 'All' && intern.workMode.toLowerCase() !== selectedWorkMode.toLowerCase()) {
          return false;
        }
        // Duration filter
        if (selectedDuration !== 'All' && !intern.duration.toLowerCase().includes(selectedDuration.toLowerCase())) {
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
      })
      .sort((a, b) => {
        if (sortBy === 'stipend_desc') {
          return b.stipendMin - a.stipendMin;
        }
        if (sortBy === 'newest') {
          return a.postedDate === 'Today' ? -1 : 1;
        }
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
  }, [liveInternships, searchQuery, selectedCategory, selectedWorkMode, selectedDuration, sortBy]);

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
          const cat = category && category !== 'all' ? category : 'All';
          if (cat !== 'All') {
            router.push(`/jobs?category=${encodeURIComponent(cat)}`);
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
        {/* ── Hero Header ── */}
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
            <div style={{ flex: '1 1 540px', minWidth: '280px' }}>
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
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    display: 'inline-block',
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
                  Live Database Internships
                </span>
                <span style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: '#94a3b8' }} />
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>
                  {isLoading ? 'Querying database...' : `${totalDatabaseCount || liveInternships.length} Dynamic Roles Found`}
                </span>
              </div>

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
                Launch Your Career with Premier Internships
              </h1>
              <p
                style={{
                  margin: 0,
                  fontSize: '1rem',
                  lineHeight: 1.6,
                  color: '#475569',
                  maxWidth: '560px',
                }}
              >
                Direct access to high-impact internships queried dynamically from our verified database with mentorship tracks and PPO conversion.
              </p>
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
                placeholder="Search internship titles, companies, or skills..."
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
                  <option value="stipend_desc">Highest Stipend</option>
                  <option value="newest">Recently Added</option>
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

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', paddingTop: '4px' }}>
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

              <div style={{ marginLeft: 'auto', fontSize: '0.86rem', color: '#64748b', fontWeight: 500 }}>
                Showing <strong style={{ color: '#0f172a' }}>{filteredInternships.length}</strong> active programs
              </div>
            </div>
          </div>
        </section>

        {/* ── Dynamic Database Internships Grid ── */}
        {databaseError && !isLoading ? (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '60px 24px',
              textAlign: 'center',
              border: '1px solid #fed7aa',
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
              The live database is connecting. Click below to load dynamic internship programs.
            </p>
            <button
              type="button"
              onClick={loadInternships}
              style={{
                backgroundColor: '#10b981',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '11px 26px',
                fontSize: '0.92rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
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
                borderTopColor: '#10b981',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 750, color: '#0f172a' }}>
                Querying Live Database...
              </div>
              <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '4px' }}>
                Fetching dynamic internship programs from production database
              </div>
            </div>
          </div>
        ) : filteredInternships.length === 0 ? (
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
              Try clearing duration filters or selecting 'All' tracks.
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
    <Suspense fallback={<div style={{ padding: '100px', textAlign: 'center' }}>Loading Dynamic Internships...</div>}>
      <InternshipsContent />
    </Suspense>
  );
}
