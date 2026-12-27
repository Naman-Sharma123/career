'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchJobFacets, prefetchJobs } from '@/lib/api';

const CORE_ROUTES = ['/', '/jobs', '/discover', '/profile', '/resume', '/ats', '/applications', '/saved-jobs'];

/**
 * Silently warms the 80-job client cache, real 42k+ filter facets, and core route bundles
 * on app boot so jumping between Homepage, /jobs, /profile, and job details feels instant!
 */
export default function JobsPrefetcher() {
  const router = useRouter();

  useEffect(() => {
    prefetchJobs(80);
    fetchJobFacets().catch(() => {});
    CORE_ROUTES.forEach((route) => {
      try {
        router.prefetch(route);
      } catch {
        // ignore prefetch errors
      }
    });
  }, [router]);

  return null;
}
