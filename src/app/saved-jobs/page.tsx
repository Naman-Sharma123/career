'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Bookmark } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import JobCard from '@/components/jobs/JobCard';
import { useAuth } from '@/components/authentations/AuthContext';
import type { JobListing } from '@/data/listingsData';
import { fetchLiveJobById } from '@/lib/api';

export default function SavedJobsPage() {
  const router = useRouter();
  const { user, loading, savedJobIds } = useAuth();
  const [filterQuery, setFilterQuery] = useState('');
  const [savedJobsList, setSavedJobsList] = useState<JobListing[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login?redirect=/saved-jobs');
    }
  }, [user, loading, router]);

  useEffect(() => {
    let mounted = true;
    if (savedJobIds.length === 0) {
      setSavedJobsList([]);
      return;
    }
    setIsLoadingJobs(true);
    (async () => {
      try {
        const fetched = await Promise.all(
          savedJobIds.map(async (id) => {
            try {
              return await fetchLiveJobById(id);
            } catch {
              return null;
            }
          })
        );
        if (mounted) {
          setSavedJobsList(fetched.filter((j): j is JobListing => Boolean(j)));
        }
      } finally {
        if (mounted) setIsLoadingJobs(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [savedJobIds]);

  const filteredJobs = savedJobsList.filter((job) => {
    if (!filterQuery.trim()) return true;
    const q = filterQuery.toLowerCase();
    return (
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
        <Header />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555E57' }}>
          Verifying session...
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
      <Header />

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
              Bookmarked · {savedJobIds.length} Saved
            </span>
            <h1 className="sig-display" style={{ fontSize: 'clamp(2.1rem, 3.6vw, 2.75rem)', fontWeight: 700, letterSpacing: '-0.03em', color: '#171B18', marginTop: '4px' }}>
              Saved Opportunities
            </h1>
          </div>

          {savedJobsList.length > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #D2D6CE',
                borderRadius: '10px',
                padding: '9px 12px',
                minWidth: '250px',
              }}
            >
              <Search size={15} color="#555E57" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter saved roles..."
                style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '0.9rem', color: '#171B18' }}
              />
            </div>
          )}
        </div>

        {isLoadingJobs ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="sig-skeleton" style={{ height: '190px', borderRadius: '14px' }} />
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7E1',
              borderRadius: '16px',
              padding: '56px 24px',
              textAlign: 'center',
            }}
          >
            <Bookmark size={28} color="#171B18" style={{ margin: '0 auto 12px' }} />
            <h2 className="sig-display" style={{ fontSize: '1.3rem', fontWeight: 700, color: '#171B18', marginBottom: '6px' }}>
              {savedJobIds.length === 0 ? 'No saved opportunities yet' : 'No saved roles match your filter'}
            </h2>
            <p style={{ fontSize: '0.94rem', color: '#555E57', marginBottom: '18px' }}>
              Bookmark any role while exploring to keep track of it here.
            </p>
            <Link href="/jobs" className="sig-btn-primary" style={{ display: 'inline-block', padding: '11px 20px', fontSize: '0.9rem' }}>
              Explore jobs →
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
