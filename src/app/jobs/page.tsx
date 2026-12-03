'use client';

import React, { useState, useMemo, useCallback, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, RotateCcw, X, Globe, Sparkles } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import JobCard from '@/components/jobs/JobCard';
import { JobListing } from '@/data/listingsData';
import { fetchLiveJobs } from '@/lib/api';

function JobsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';
  const initialWorkMode = searchParams.get('workMode') || 'All';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedWorkMode, setSelectedWorkMode] = useState<string>(initialWorkMode);
  const [selectedExp, setSelectedExp] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'salary_desc' | 'newest'>('featured');

  const [liveJobs, setLiveJobs] = useState<JobListing[]>([]);
  const [totalJobsCount, setTotalJobsCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);
  const [databaseError, setDatabaseError] = useState<string>('');

  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All');
    const wm = searchParams.get('workMode');
    if (wm) setSelectedWorkMode(wm);
    const q = searchParams.get('q');
    if (q !== null) setSearchQuery(q);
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

  const categories = [
    'All',
    'Engineering & Tech',
    'AI & Data Science',
    'Product & Design',
    'Growth & Marketing',
    'Operations & Finance',
  ];

  const workModes = ['All', 'Remote', 'Hybrid', 'On-site'];
  const experienceLevels = [
    'All',
    'Entry Level (0-1 yr)',
    'Mid Level (2-4 yrs)',
    'Senior (5+ yrs)',
    'Lead / Staff',
  ];

  const filteredJobs = useMemo(() => {
    return liveJobs
      .filter((job) => {
        if (selectedCategory !== 'All') {
          const catLower = selectedCategory.toLowerCase();
          const matchCat = job.category.toLowerCase() === catLower;
          const matchTech =
            catLower.includes('engineer') &&
            /engineer|developer|architect|tech|software|devops|cloud|security|backend|frontend|fullstack|code|system/.test(
              `${job.title} ${(job.skills || []).join(' ')}`.toLowerCase()
            );
          const matchAI =
            catLower.includes('ai') &&
            /data|ai|machine learning|ml|analytics|python|scientist/.test(
              `${job.title} ${(job.skills || []).join(' ')}`.toLowerCase()
            );
          const matchDesign =
            catLower.includes('design') &&
            /design|product|ui|ux|creative|visual/.test(`${job.title} ${(job.skills || []).join(' ')}`.toLowerCase());
          const matchGrowth =
            catLower.includes('growth') &&
            /marketing|growth|sales|seo|content|business dev/.test(
              `${job.title} ${(job.skills || []).join(' ')}`.toLowerCase()
            );
          const matchOps =
            catLower.includes('operation') &&
            /finance|operation|account|hr|legal|talent|compliance/.test(
              `${job.title} ${(job.skills || []).join(' ')}`.toLowerCase()
            );
          if (!matchCat && !matchTech && !matchAI && !matchDesign && !matchGrowth && !matchOps) {
            return false;
          }
        }
        if (selectedWorkMode !== 'All' && job.workMode.toLowerCase() !== selectedWorkMode.toLowerCase()) {
          return false;
        }
        if (selectedExp !== 'All' && job.experience.toLowerCase() !== selectedExp.toLowerCase()) {
          return false;
        }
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
        if (sortBy === 'salary_desc') return b.salaryMin - a.salaryMin;
        if (sortBy === 'newest') return a.postedDate === 'Today' ? -1 : 1;
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
  }, [liveJobs, searchQuery, selectedCategory, selectedWorkMode, selectedExp, sortBy]);

  const remoteInFiltered = useMemo(
    () => filteredJobs.filter((j) => j.workMode === 'Remote').length,
    [filteredJobs]
  );

  const activeFilters = [
    searchQuery.trim() ? { key: 'q', label: `Query: ${searchQuery.trim()}`, clear: () => setSearchQuery('') } : null,
    selectedCategory !== 'All'
      ? { key: 'cat', label: selectedCategory, clear: () => setSelectedCategory('All') }
      : null,
    selectedWorkMode !== 'All'
      ? { key: 'mode', label: selectedWorkMode, clear: () => setSelectedWorkMode('All') }
      : null,
    selectedExp !== 'All' ? { key: 'exp', label: selectedExp, clear: () => setSelectedExp('All') } : null,
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedWorkMode('All');
    setSelectedExp('All');
    setSortBy('featured');
    router.push('/jobs');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
      <Header
        onOpenJobs={(cat) => setSelectedCategory(cat || 'All')}
        onOpenSearch={(q) => setSearchQuery(q || '')}
      />

      <main className="sig-mobile-pad" style={{ flex: 1, maxWidth: '1320px', width: '100%', margin: '0 auto', padding: '44px 24px 72px' }}>
        {/* Header Banner */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '16px',
            paddingBottom: '24px',
            borderBottom: '1px solid #E5E7E1',
            marginBottom: '24px',
          }}
        >
          <div>
            <span className="sig-mono" style={{ fontSize: '0.78rem', color: '#555E57', fontWeight: 600, textTransform: 'uppercase' }}>
              {isLiveConnected ? `● SKYE CAREERS · ${totalJobsCount.toLocaleString()} LIVE ROLES` : 'OPPORTUNITY EXPLORER'}
            </span>
            <h1 className="sig-display" style={{ fontSize: 'clamp(2.1rem, 3.6vw, 2.75rem)', fontWeight: 700, letterSpacing: '-0.03em', color: '#171B18', marginTop: '4px' }}>
              {selectedWorkMode === 'Remote' ? 'Remote Opportunities' : 'Explore Jobs'}
            </h1>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <span
              className="sig-mono"
              style={{
                fontSize: '0.8rem',
                color: '#171B18',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7E1',
                padding: '6px 12px',
                borderRadius: '8px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 600,
              }}
            >
              <Globe size={14} color="#171B18" /> {remoteInFiltered} remote in view
            </span>
            <span className="sig-mono" style={{ fontSize: '0.85rem', color: '#555E57', fontWeight: 600 }}>
              {filteredJobs.length} results
            </span>
          </div>
        </div>

        {/* Clean White Filter Toolbar */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7E1',
            borderRadius: '14px',
            padding: '18px',
            marginBottom: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            boxShadow: '0 1px 3px rgba(23,27,24,0.04)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <div
              style={{
                flex: '1 1 260px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#FAFAF7',
                border: '1px solid #D2D6CE',
                borderRadius: '10px',
                padding: '10px 12px',
              }}
            >
              <Search size={16} color="#555E57" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by title, company, skill, or location..."
                style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '0.92rem', color: '#171B18' }}
              />
            </div>

            <select
              value={selectedExp}
              onChange={(e) => setSelectedExp(e.target.value)}
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #D2D6CE',
                backgroundColor: '#FAFAF7',
                color: '#171B18',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              {experienceLevels.map((exp) => (
                <option key={exp} value={exp}>
                  {exp === 'All' ? 'All Experience' : exp}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #D2D6CE',
                backgroundColor: '#FAFAF7',
                color: '#171B18',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="salary_desc">Sort: Highest Salary</option>
            </select>

            <button
              type="button"
              onClick={handleResetFilters}
              className="sig-btn-secondary"
              style={{ padding: '10px 14px', fontSize: '0.86rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
              <SlidersHorizontal size={14} color="#737B75" style={{ marginRight: '4px' }} />
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      border: '1px solid',
                      borderColor: active ? '#171B18' : '#E5E7E1',
                      backgroundColor: active ? '#C5FF65' : '#FAFAF7',
                      color: '#171B18',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {workModes.map((mode) => {
                const active = selectedWorkMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSelectedWorkMode(mode)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      border: '1px solid',
                      borderColor: active ? '#171B18' : '#E5E7E1',
                      backgroundColor: active ? '#171B18' : '#FAFAF7',
                      color: active ? '#FFFFFF' : '#171B18',
                      fontSize: '0.8rem',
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
        </div>

        {/* Active Filter Chips */}
        {activeFilters.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600, textTransform: 'uppercase' }}>
              Active:
            </span>
            {activeFilters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={f.clear}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 11px',
                  borderRadius: '999px',
                  backgroundColor: '#C5FF65',
                  border: '1px solid #171B18',
                  color: '#171B18',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {f.label} <X size={13} />
              </button>
            ))}
          </div>
        )}

        {/* Results */}
        {isLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7E1',
                  borderRadius: '14px',
                  padding: '22px',
                  height: '210px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div className="sig-skeleton" style={{ width: '48%', height: '14px', marginBottom: '14px' }} />
                  <div className="sig-skeleton" style={{ width: '85%', height: '20px', marginBottom: '10px' }} />
                  <div className="sig-skeleton" style={{ width: '60%', height: '14px' }} />
                </div>
                <div className="sig-skeleton" style={{ width: '100%', height: '24px' }} />
              </div>
            ))}
          </div>
        ) : databaseError && filteredJobs.length === 0 ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #FCA5A5',
              borderRadius: '14px',
              padding: '36px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '1.15rem', color: '#B91C1C', marginBottom: '6px' }}>
              Unable to reach jobs API
            </div>
            <p style={{ fontSize: '0.94rem', color: '#555E57', marginBottom: '16px' }}>{databaseError}</p>
            <button type="button" onClick={loadJobs} className="sig-btn-primary" style={{ padding: '10px 18px', fontSize: '0.88rem' }}>
              Retry connection
            </button>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7E1',
              borderRadius: '14px',
              padding: '48px 24px',
              textAlign: 'center',
            }}
          >
            <Sparkles size={24} color="#171B18" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontWeight: 700, fontSize: '1.15rem', color: '#171B18', marginBottom: '6px' }}>No matching roles found</div>
            <p style={{ fontSize: '0.94rem', color: '#555E57', marginBottom: '16px' }}>
              Try clearing a filter or searching for a broader role or skill.
            </p>
            <button type="button" onClick={handleResetFilters} className="sig-btn-secondary" style={{ padding: '9px 16px', fontSize: '0.88rem' }}>
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
              {filteredJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>

            {currentPage < totalPages && (
              <div style={{ textAlign: 'center', marginTop: '36px' }}>
                <button
                  type="button"
                  onClick={loadMoreJobs}
                  disabled={isLoadingMore}
                  className="sig-btn-primary"
                  style={{ padding: '12px 24px', fontSize: '0.92rem' }}
                >
                  {isLoadingMore ? 'Loading more...' : 'Load more opportunities'}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: '#F5F4EF' }} />}>
      <JobsContent />
    </Suspense>
  );
}
