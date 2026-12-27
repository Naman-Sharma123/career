'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, ArrowUpRight, Briefcase, Sparkles, TrendingUp } from 'lucide-react';
import { fetchLiveJobs, getCachedJobs, searchCachedJobsLocal } from '@/lib/api';
import type { JobListing } from '@/data/listingsData';

const ROLE_SUGGESTIONS = [
  'Software Engineer',
  'Software Developer',
  'Product Manager',
  'Product Designer',
  'Data Analyst',
  'Data Scientist',
  'Data Engineer',
  'Frontend Developer',
  'Backend Engineer',
  'Full-Stack Developer',
  'React Developer',
  'Node.js Developer',
  'Python Developer',
  'Java Developer',
  'DevOps Engineer',
  'Cloud Engineer',
  'Site Reliability Engineer',
  'Machine Learning Engineer',
  'AI Engineer',
  'UX Designer',
  'UI/UX Designer',
  'Graphic Designer',
  'QA Engineer',
  'Automation Tester',
  'Mobile Developer',
  'Android Developer',
  'iOS Developer',
  'Cybersecurity Engineer',
  'Business Analyst',
  'Marketing Manager',
  'Growth Marketing',
  'Content Writer',
  'SEO Specialist',
  'Sales Executive',
  'Account Executive',
  'Business Development',
  'Customer Success Manager',
  'Operations Manager',
  'Finance Analyst',
  'Accountant',
  'HR Manager',
  'Technical Recruiter',
  'Internship',
  'Fresher Software Engineer',
  'Remote Developer',
];

const LOCATION_SUGGESTIONS = [
  'Bengaluru',
  'Hyderabad',
  'Pune',
  'Mumbai',
  'Delhi NCR',
  'Noida',
  'Gurugram',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Kochi',
  'India',
  'Remote',
  'New York',
  'San Francisco',
  'Seattle',
  'Austin',
  'Boston',
  'Chicago',
  'United States',
  'London',
  'Manchester',
  'United Kingdom',
  'Sydney',
  'Melbourne',
  'Australia',
  'Singapore',
  'Toronto',
  'Dublin',
  'Amsterdam',
  'Berlin',
];

const DEFAULT_TRENDING = [
  'Software Engineer',
  'Product Manager',
  'Data Analyst',
  'UX Designer',
  'Marketing',
];

export interface SearchSuggestionsDropdownProps {
  query: string;
  visible: boolean;
  mode?: 'jobs' | 'location';
  theme?: 'dark' | 'light';
  onSelectSuggestion: (value: string) => void;
  onSelectJob?: (job: JobListing) => void;
  onClose?: () => void;
  alignRight?: boolean;
}

export default function SearchSuggestionsDropdown({
  query,
  visible,
  mode = 'jobs',
  theme = 'light',
  onSelectSuggestion,
  onSelectJob,
  onClose,
  alignRight = false,
}: SearchSuggestionsDropdownProps) {
  const router = useRouter();
  const [liveMatches, setLiveMatches] = useState<JobListing[]>([]);
  const [loadingLive, setLoadingLive] = useState(false);

  const trimmed = query.trim();
  const qLower = trimmed.toLowerCase();

  // Compute instant keyword or location autocomplete suggestions (0ms!)
  const termSuggestions = useMemo(() => {
    if (mode === 'location') {
      if (!qLower) return LOCATION_SUGGESTIONS.slice(0, 8);
      const starts = LOCATION_SUGGESTIONS.filter((l) => l.toLowerCase().startsWith(qLower));
      const includes = LOCATION_SUGGESTIONS.filter(
        (l) => !l.toLowerCase().startsWith(qLower) && l.toLowerCase().includes(qLower)
      );
      return [...starts, ...includes].slice(0, 7);
    }

    if (!qLower) return DEFAULT_TRENDING;

    const pool = [...ROLE_SUGGESTIONS];
    // Include real matching company/title suggestions from local cache
    const cachedJobs = searchCachedJobsLocal(trimmed);
    for (const j of cachedJobs) {
      if (j.company && j.company.length <= 32 && j.company.toLowerCase().includes(qLower)) {
        pool.push(j.company);
      }
      if (j.title && j.title.length <= 44 && j.title.toLowerCase().includes(qLower)) {
        pool.push(j.title);
      }
    }

    const seen = new Set<string>();
    const starts: string[] = [];
    const contains: string[] = [];
    for (const item of pool) {
      const k = item.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      if (k.startsWith(qLower)) starts.push(item);
      else if (k.includes(qLower)) contains.push(item);
    }
    return [...starts, ...contains].slice(0, 5);
  }, [mode, qLower, trimmed]);

  // Compute instant local recommended jobs (0ms!)
  const instantJobs = useMemo(() => {
    if (mode !== 'jobs') return [];
    if (!trimmed) {
      const cached = getCachedJobs({ limit: 80, sort: 'newest' });
      return (cached?.jobs || []).slice(0, 4);
    }
    return searchCachedJobsLocal(trimmed).slice(0, 4);
  }, [mode, trimmed]);

  // Debounced live DB fetch for deeper half-word matches across all 42k+ jobs
  useEffect(() => {
    if (!visible || mode !== 'jobs') return;
    if (trimmed.length < 2) {
      setLiveMatches([]);
      setLoadingLive(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingLive(true);
      try {
        const res = await fetchLiveJobs(
          { search: trimmed, limit: 6, page: 1 },
          { signal: controller.signal }
        );
        if (!res.aborted && Array.isArray(res.jobs)) {
          setLiveMatches(res.jobs.slice(0, 4));
        }
      } finally {
        setLoadingLive(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [visible, mode, trimmed]);

  if (!visible) return null;

  const recommendedJobs =
    trimmed.length >= 2 && liveMatches.length > 0 ? liveMatches : instantJobs;

  const isDark = theme === 'dark';
  const bg = isDark ? '#121516' : '#FFFFFF';
  const border = isDark ? 'rgba(255,255,255,0.14)' : '#E2E4DD';
  const text = isDark ? '#F5F5F0' : '#151714';
  const muted = isDark ? '#9BA49C' : '#5F665F';
  const hoverBg = isDark ? 'rgba(197,255,101,0.1)' : '#F5F4EF';
  const accent = isDark ? '#C5FF65' : '#2F480E';
  const divider = isDark ? 'rgba(255,255,255,0.08)' : '#ECEAE3';
  const shadow = isDark
    ? '0 22px 54px rgba(0, 0, 0, 0.58)'
    : '0 18px 46px rgba(21, 23, 20, 0.14)';

  const handleJobClick = (job: JobListing) => {
    onClose?.();
    if (onSelectJob) {
      onSelectJob(job);
    } else {
      router.push(`/jobs/${encodeURIComponent(job.id)}`);
    }
  };

  if (termSuggestions.length === 0 && recommendedJobs.length === 0 && !loadingLive) {
    return null;
  }

  return (
    <div
      role="listbox"
      aria-label={mode === 'location' ? 'Location suggestions' : 'Search suggestions and recommended jobs'}
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        left: alignRight ? 'auto' : 0,
        right: alignRight ? 0 : 0,
        minWidth: mode === 'location' ? '240px' : '300px',
        backgroundColor: bg,
        border: `1px solid ${border}`,
        borderRadius: '14px',
        boxShadow: shadow,
        padding: '8px',
        zIndex: 1350,
        maxHeight: '390px',
        overflowY: 'auto',
        textAlign: 'left',
      }}
    >
      {/* Prefix / Keyword / Location Suggestions */}
      {termSuggestions.length > 0 && (
        <div style={{ marginBottom: recommendedJobs.length > 0 ? '6px' : 0 }}>
          <div
            className="sig-mono"
            style={{
              fontSize: '0.67rem',
              color: muted,
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
              padding: '5px 10px 6px',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            {mode === 'location' ? (
              <>
                <MapPin size={11} color={accent} /> Popular & matching locations
              </>
            ) : trimmed ? (
              <>
                <Search size={11} color={accent} /> Suggestions
              </>
            ) : (
              <>
                <TrendingUp size={11} color={accent} /> Trending searches
              </>
            )}
          </div>
          {termSuggestions.map((item) => (
            <button
              key={item}
              type="button"
              role="option"
              aria-selected={false}
              onMouseDown={(e) => {
                e.preventDefault();
                onSelectSuggestion(item);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                padding: '8px 10px',
                borderRadius: '9px',
                border: 'none',
                backgroundColor: 'transparent',
                color: text,
                fontSize: '0.86rem',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverBg)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                {mode === 'location' ? (
                  <MapPin size={13} color={muted} style={{ flexShrink: 0 }} />
                ) : (
                  <Search size={13} color={muted} style={{ flexShrink: 0 }} />
                )}
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item}
                </span>
              </span>
              <ArrowUpRight size={13} color={muted} style={{ flexShrink: 0, opacity: 0.6 }} />
            </button>
          ))}
        </div>
      )}

      {/* Recommended / Matching Live Jobs */}
      {mode === 'jobs' && (recommendedJobs.length > 0 || loadingLive) && (
        <div style={{ borderTop: termSuggestions.length > 0 ? `1px solid ${divider}` : 'none', paddingTop: '6px' }}>
          <div
            className="sig-mono"
            style={{
              fontSize: '0.67rem',
              color: muted,
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
              padding: '5px 10px 6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Sparkles size={11} color={accent} />
              {trimmed ? 'Matching jobs' : 'Recommended jobs'}
            </span>
            {loadingLive && <span>Updating…</span>}
          </div>
          {recommendedJobs.map((job) => (
            <button
              key={job.id}
              type="button"
              role="option"
              aria-selected={false}
              onMouseDown={(e) => {
                e.preventDefault();
                handleJobClick(job);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '8px 10px',
                borderRadius: '9px',
                border: 'none',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background-color 0.12s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverBg)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    color: text,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {job.title}
                </div>
                <div
                  style={{
                    fontSize: '0.74rem',
                    color: muted,
                    marginTop: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                    <Briefcase size={10} /> {job.company}
                  </span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    · {job.location}
                  </span>
                </div>
              </div>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  color: accent,
                  backgroundColor: isDark ? 'rgba(197,255,101,0.12)' : '#EEFCD0',
                  padding: '2px 7px',
                  borderRadius: '999px',
                  flexShrink: 0,
                }}
              >
                {job.workMode}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
