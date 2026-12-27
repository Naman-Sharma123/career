'use client';

import { useEffect } from 'react';
import { fetchJobFacets, prefetchJobs } from '@/lib/api';

/**
 * Silently warms the 80-job client cache AND real 42k+ filter facets on app boot
 * so navigating to /jobs, /discover, or any /jobs/[id] detail page opens instantly.
 */
export default function JobsPrefetcher() {
  useEffect(() => {
    prefetchJobs(80);
    fetchJobFacets();
  }, []);

  return null;
}
