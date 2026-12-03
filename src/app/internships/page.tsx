'use client';

import React, { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, RotateCcw, Sparkles } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import InternshipCard from '@/components/internships/InternshipCard';
import { InternshipListing, JobListing } from '@/data/listingsData';
import { fetchLiveJobs } from '@/lib/api';

function mapJobToInternship(job: JobListing, index: number): InternshipListing {
  const durations = ['3 Months', '4 Months', '6 Months'];
  const cohorts = ['Summer 2026 Cohort', 'Fall 2026 Cohort', 'Winter 2026 Track'];
  const title = job.title.toLowerCase().includes('intern') ? job.title : `${job.title} Intern`;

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

  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedWorkMode, setSelectedWorkMode] = useState<string>('All');
  const [selectedDuration, setSelectedDuration] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'stipend_desc' | 'newest'>('featured');

  const [liveInternships, setLiveInternships] = useState<InternshipListing[]>([]);
  const [totalDatabaseCount, setTotalDatabaseCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [databaseError, setDatabaseError] = useState<string>('');

  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All');
    const q = searchParams.get('q');
    if (q !== null) setSearchQuery(q);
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

  const categories = ['All', 'Engineering & Tech', 'AI & Data Science', 'Product & Design', 'Growth & Marketing'];
  const workModes = ['All', 'Remote', 'Hybrid', 'On-site'];
  const durations = ['All', '3 Months', '4 Months', '6 Months'];

  const filteredInternships = useMemo(() => {
    return liveInternships
      .filter((intern) => {
        if (selectedCategory !== 'All') {
          const catLower = selectedCategory.toLowerCase();
          const matchCat = intern.category.toLowerCase() === catLower;
          const matchTech =
            catLower.includes('engineer') &&
            /engineer|developer|architect|tech|software|devops|cloud|security|backend|frontend|fullstack|code|system/.test(
              `${intern.title} ${(intern.skills || []).join(' ')}`.toLowerCase()
            );
          const matchAI =
            catLower.includes('ai') &&
            /data|ai|machine learning|ml|analytics|python|scientist/.test(
              `${intern.title} ${(intern.skills || []).join(' ')}`.toLowerCase()
            );
          const matchDesign =
            catLower.includes('design') &&
            /design|product|ui|ux|creative|visual/.test(`${intern.title} ${(intern.skills || []).join(' ')}`.toLowerCase());
          const matchGrowth =
            catLower.includes('growth') &&
            /marketing|growth|sales|seo|content|business dev/.test(
              `${intern.title} ${(intern.skills || []).join(' ')}`.toLowerCase()
            );
          if (!matchCat && !matchTech && !matchAI && !matchDesign && !matchGrowth) return false;
        }
        if (selectedWorkMode !== 'All' && intern.workMode.toLowerCase() !== selectedWorkMode.toLowerCase()) return false;
        if (selectedDuration !== 'All' && !intern.duration.toLowerCase().includes(selectedDuration.toLowerCase())) return false;
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchesTitle = intern.title.toLowerCase().includes(query);
          const matchesCompany = intern.company.toLowerCase().includes(query);
          const matchesSkills = intern.skills.some((s) => s.toLowerCase().includes(query));
          const matchesLocation = intern.location.toLowerCase().includes(query);
          const matchesCohort = intern.cohort.toLowerCase().includes(query);
          if (!matchesTitle && !matchesCompany && !matchesSkills && !matchesLocation && !matchesCohort) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'stipend_desc') return b.stipendMin - a.stipendMin;
        if (sortBy === 'newest') return a.postedDate === 'Today' ? -1 : 1;
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
  }, [liveInternships, searchQuery, selectedCategory, selectedWorkMode, selectedDuration, sortBy]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedWorkMode('All');
    setSelectedDuration('All');
    setSortBy('featured');
    router.push('/internships');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
      <Header onOpenInternships={(cat) => setSelectedCategory(cat || 'All')} />

      <main className="sig-mobile-pad" style={{ flex: 1, maxWidth: '1320px', width: '100%', margin: '0 auto', padding: '44px 24px 72px' }}>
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
              ● INTERNSHIP COHORTS · {totalDatabaseCount || filteredInternships.length} TRACKS
            </span>
            <h1 className="sig-display" style={{ fontSize: 'clamp(2.1rem, 3.6vw, 2.75rem)', fontWeight: 700, letterSpacing: '-0.03em', color: '#171B18', marginTop: '4px' }}>
              Paid Internships
            </h1>
          </div>
          <div className="sig-mono" style={{ fontSize: '0.85rem', color: '#555E57', fontWeight: 600 }}>
            {filteredInternships.length} tracks
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7E1',
            borderRadius: '14px',
            padding: '18px',
            marginBottom: '24px',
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
                placeholder="Search internships, skills, cohorts..."
                style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '0.92rem', color: '#171B18' }}
              />
            </div>

            <select
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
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
              {durations.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Durations' : d}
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
              <option value="stipend_desc">Sort: Highest Stipend</option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              className="sig-btn-secondary"
              style={{ padding: '10px 14px', fontSize: '0.86rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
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
                }}
              >
                <div className="sig-skeleton" style={{ width: '48%', height: '14px', marginBottom: '14px' }} />
                <div className="sig-skeleton" style={{ width: '80%', height: '20px', marginBottom: '10px' }} />
                <div className="sig-skeleton" style={{ width: '60%', height: '14px' }} />
              </div>
            ))}
          </div>
        ) : databaseError && filteredInternships.length === 0 ? (
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #FCA5A5', borderRadius: '14px', padding: '32px', textAlign: 'center' }}>
            <div style={{ fontWeight: 700, color: '#B91C1C', marginBottom: '6px' }}>Unable to load internships</div>
            <p style={{ fontSize: '0.94rem', color: '#555E57', marginBottom: '16px' }}>{databaseError}</p>
            <button type="button" onClick={loadInternships} className="sig-btn-primary" style={{ padding: '10px 18px', fontSize: '0.88rem' }}>
              Retry
            </button>
          </div>
        ) : filteredInternships.length === 0 ? (
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7E1', borderRadius: '14px', padding: '48px 24px', textAlign: 'center' }}>
            <Sparkles size={24} color="#171B18" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontWeight: 700, color: '#171B18', marginBottom: '6px' }}>No internships match your filters</div>
            <button type="button" onClick={handleReset} className="sig-btn-secondary" style={{ padding: '9px 16px', fontSize: '0.88rem', marginTop: '10px' }}>
              Clear filters
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {filteredInternships.map((internship) => (
              <InternshipCard key={internship.id} internship={internship} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function InternshipsPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: '#F5F4EF' }} />}>
      <InternshipsContent />
    </Suspense>
  );
}
