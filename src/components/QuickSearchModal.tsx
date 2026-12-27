'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowUpRight, MapPin, Briefcase, Sparkles } from 'lucide-react';
import { fetchLiveJobs, searchCachedJobsLocal } from '@/lib/api';
import type { JobListing } from '@/data/listingsData';

const ROLE_PREFIX_SUGGESTIONS = [
  'Software Engineer',
  'Software Developer',
  'Product Manager',
  'Product Designer',
  'Data Analyst',
  'Data Scientist',
  'Frontend Developer',
  'Backend Engineer',
  'Full-Stack Developer',
  'React Developer',
  'Node.js Developer',
  'Python Developer',
  'DevOps Engineer',
  'Cloud Engineer',
  'Machine Learning Engineer',
  'AI Engineer',
  'UX Designer',
  'QA Engineer',
  'Marketing Manager',
  'Sales Executive',
  'Finance Analyst',
  'HR Manager',
  'Business Analyst',
  'Internship',
];

const POPULAR_QUERIES = [
  'Product Manager',
  'Software Engineer',
  'Data Analyst',
  'UX Designer',
  'Marketing',
];

export default function QuickSearchModal({
  isOpen,
  onClose,
  onSubmitQuery,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmitQuery?: (query: string) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<JobListing[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 30);
      setActiveIndex(0);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }

    // Show instant local cache matches first (0ms)
    const instant = searchCachedJobsLocal(trimmed).slice(0, 6);
    if (instant.length > 0) {
      setResults(instant);
      setActiveIndex(0);
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetchLiveJobs(
          { search: trimmed, limit: 8, page: 1 },
          { signal: controller.signal }
        );
        if (!res.aborted && res.jobs) {
          setResults(res.jobs.slice(0, 6));
          setActiveIndex(0);
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  if (!isOpen) return null;

  const navigateToSearch = (term: string) => {
    const q = term.trim();
    onSubmitQuery?.(q);
    onClose();
    if (q) {
      fetchLiveJobs({ search: q, limit: 80, page: 1 }).catch(() => {});
      router.push(`/jobs?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/jobs');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const itemsCount = query.trim() ? results.length : POPULAR_QUERIES.length;
    if (e.key === 'ArrowDown' && itemsCount > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % itemsCount);
    } else if (e.key === 'ArrowUp' && itemsCount > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + itemsCount) % itemsCount);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (query.trim()) {
        const selected = results[activeIndex];
        if (selected && e.metaKey) {
          onClose();
          router.push(`/jobs/${encodeURIComponent(selected.id)}`);
        } else {
          navigateToSearch(query);
        }
      } else if (POPULAR_QUERIES[activeIndex]) {
        navigateToSearch(POPULAR_QUERIES[activeIndex]);
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search jobs"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1600,
        backgroundColor: 'rgba(5, 7, 8, 0.72)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '88px 16px 24px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '620px',
          backgroundColor: '#111415',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: '18px',
          overflow: 'hidden',
          boxShadow: '0 28px 80px rgba(0,0,0,0.65)',
          color: '#F5F5F0',
        }}
      >
        {/* Search Input Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 18px',
            borderBottom: '1px solid rgba(255,255,255,0.09)',
          }}
        >
          <Search size={18} color="#C5FF65" style={{ flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search job title, skill, company, or location..."
            aria-label="Search job title, skill, company, or location"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: '#F5F5F0',
              fontSize: '1rem',
              fontFamily: 'inherit',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              style={{
                border: 'none',
                background: 'rgba(255,255,255,0.08)',
                color: '#C7CEC6',
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={13} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="sig-mono"
            aria-label="Close quick search"
            style={{
              fontSize: '0.7rem',
              color: '#9AA39A',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '6px',
              padding: '3px 7px',
              cursor: 'pointer',
            }}
          >
            ESC
          </button>
        </div>

        {/* Results or Popular */}
        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '10px' }}>
          {!query.trim() ? (
            <div>
              <div
                className="sig-mono"
                style={{
                  fontSize: '0.68rem',
                  color: '#8D968E',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  padding: '6px 10px 8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Sparkles size={12} color="#C5FF65" /> Popular searches
              </div>
              {POPULAR_QUERIES.map((term, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={term}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => navigateToSearch(term)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '11px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: active ? 'rgba(197,255,101,0.1)' : 'transparent',
                      color: active ? '#C5FF65' : '#E8EAE4',
                      fontSize: '0.92rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                      <Search size={14} color={active ? '#C5FF65' : '#7C857D'} />
                      {term}
                    </span>
                    <ArrowUpRight size={14} style={{ opacity: active ? 1 : 0.4 }} />
                  </button>
                );
              })}
            </div>
          ) : results.length > 0 ? (
            <div>
              {(() => {
                const q = query.trim().toLowerCase();
                const prefixMatches = ROLE_PREFIX_SUGGESTIONS.filter((t) =>
                  t.toLowerCase().includes(q)
                ).slice(0, 4);
                if (prefixMatches.length === 0) return null;
                return (
                  <div style={{ marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <div
                      className="sig-mono"
                      style={{
                        fontSize: '0.66rem',
                        color: '#8D968E',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        padding: '4px 10px 6px',
                      }}
                    >
                      Suggestions
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '0 10px' }}>
                      {prefixMatches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => navigateToSearch(term)}
                          style={{
                            padding: '5px 11px',
                            borderRadius: '999px',
                            border: '1px solid rgba(197,255,101,0.28)',
                            backgroundColor: 'rgba(197,255,101,0.08)',
                            color: '#DDFD9B',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 10px 8px',
                }}
              >
                <span
                  className="sig-mono"
                  style={{ fontSize: '0.68rem', color: '#8D968E', textTransform: 'uppercase', letterSpacing: '0.08em' }}
                >
                  {loading ? 'Searching live roles…' : 'Matching roles'}
                </span>
                <button
                  type="button"
                  onClick={() => navigateToSearch(query)}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: '#C5FF65',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  View all results →
                </button>
              </div>
              {results.map((job, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={job.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onClose();
                      router.push(`/jobs/${encodeURIComponent(job.id)}`);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: active ? 'rgba(197,255,101,0.1)' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: '0.91rem',
                          fontWeight: 600,
                          color: active ? '#C5FF65' : '#F5F5F0',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {job.title}
                      </div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: '#9BA49C',
                          marginTop: '2px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Briefcase size={11} /> {job.company}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={11} /> {job.location}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight size={15} color={active ? '#C5FF65' : '#7C857D'} style={{ flexShrink: 0 }} />
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: '#9BA49C', fontSize: '0.9rem' }}>
              {loading ? (
                'Searching live jobs…'
              ) : (
                <>
                  No quick preview matches.{' '}
                  <button
                    type="button"
                    onClick={() => navigateToSearch(query)}
                    style={{
                      border: 'none',
                      background: 'none',
                      color: '#C5FF65',
                      fontWeight: 600,
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                  >
                    Search all jobs for &ldquo;{query}&rdquo;
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer Hint */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 18px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            backgroundColor: '#0D1011',
            fontSize: '0.74rem',
            color: '#8D968E',
          }}
        >
          <span>Press Enter to search all roles</span>
          <button
            type="button"
            onClick={() => navigateToSearch(query)}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#C5FF65',
              color: '#0B0D0E',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Find jobs →
          </button>
        </div>
      </div>
    </div>
  );
}
