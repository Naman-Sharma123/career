'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import JobCard from '@/components/jobs/JobCard';
import { useAuth } from '@/components/authentations/AuthContext';
import type { JobListing } from '@/data/listingsData';
import { fetchLiveJobById } from '@/lib/api';

export default function SavedJobsPage() {
  const router = useRouter();
  const { user, loading, savedJobIds, toggleSaveJob } = useAuth();
  const [filterQuery, setFilterQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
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
    return () => { mounted = false; };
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
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
        <Header />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: '#64748b' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                border: '3px solid #cbd5e1',
                borderTopColor: '#2563eb',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
                margin: '0 auto 12px',
              }}
            />
            <p>Verifying authentication...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
        <Header />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
          <div
            style={{
              maxWidth: '460px',
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '36px',
              textAlign: 'center',
              boxShadow: '0 20px 40px rgba(0,0,0,0.06)',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>🔒</div>
            <h2 style={{ margin: '0 0 10px', fontSize: '1.4rem', color: '#171A40', fontWeight: 700 }}>
              Login Required
            </h2>
            <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '0.94rem', lineHeight: 1.5 }}>
              This route is protected. Please sign in to your Skye Careers account to view your saved opportunities.
            </p>
            <Link
              href="/login?redirect=/saved-jobs"
              style={{
                display: 'inline-block',
                padding: '12px 28px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                borderRadius: '10px',
                fontWeight: 650,
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
              }}
            >
              Sign In to Continue
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
      <Header />

      <main style={{ flex: 1, padding: '40px 20px 60px' }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
          {/* Header Banner */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
              marginBottom: '32px',
              backgroundColor: '#ffffff',
              padding: '28px 32px',
              borderRadius: '20px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 750, color: '#171A40' }}>
                  Saved Opportunities
                </h1>
                <span
                  style={{
                    backgroundColor: '#eff6ff',
                    color: '#2563eb',
                    fontWeight: 700,
                    fontSize: '0.86rem',
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    border: '1px solid #bfdbfe',
                  }}
                >
                  {savedJobsList.length} saved
                </span>
              </div>
              <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '0.94rem' }}>
                Welcome back, <strong>{user.name}</strong> ({user.email}). Keep track of your bookmarked roles.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <input
                type="text"
                placeholder="Search saved jobs..."
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                style={{
                  padding: '10px 16px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.9rem',
                  outline: 'none',
                  minWidth: '220px',
                }}
              />
              <Link
                href="/jobs"
                style={{
                  padding: '10px 18px',
                  backgroundColor: '#f1f5f9',
                  color: '#1e293b',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  border: '1px solid #e2e8f0',
                }}
              >
                + Browse More
              </Link>
            </div>
          </div>

          {/* Job Listings Grid */}
          {filteredJobs.length === 0 ? (
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                border: '1px dashed #cbd5e1',
                padding: '60px 20px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '14px' }}>⭐</div>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', color: '#171A40', fontWeight: 700 }}>
                {filterQuery ? 'No matching saved jobs found' : 'No saved jobs yet'}
              </h3>
              <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '0.94rem' }}>
                {filterQuery
                  ? 'Try adjusting your search query'
                  : 'Bookmark interesting positions while browsing to apply or review them later.'}
              </p>
              <Link
                href="/jobs"
                style={{
                  display: 'inline-block',
                  padding: '12px 24px',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  borderRadius: '10px',
                  fontWeight: 650,
                  textDecoration: 'none',
                }}
              >
                Explore All Jobs
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
                gap: '24px',
              }}
            >
              {filteredJobs.map((job) => (
                <div key={job.id} style={{ position: 'relative' }}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
