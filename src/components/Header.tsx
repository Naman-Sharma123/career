'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/components/authentations';

export interface HeaderProps {
  onOpenJobs?: (category?: string) => void;
  onOpenInternships?: (category?: string) => void;
  onOpenSearch?: (query?: string) => void;
  // Backward compatibility callbacks
  onOurCompany?: () => void;
  onPipeline?: () => void;
  onSpotlight?: () => void;
  onMediaInvestors?: () => void;
  onContact?: () => void;
  onFeatures?: () => void;
  onSolutions?: () => void;
  onResources?: () => void;
  onCompany?: () => void;
  onPricing?: () => void;
  onLogin?: () => void;
  onStartForFree?: () => void;
  onRegister?: () => void;
  onForEmployers?: () => void;
}

export default function Header({
  onOpenJobs,
  onOpenInternships,
  onOpenSearch,
  onOurCompany,
  onPipeline,
  onSpotlight,
  onMediaInvestors,
  onContact,
  onFeatures,
  onSolutions,
  onResources,
  onCompany,
  onPricing,
  onLogin,
  onStartForFree,
  onRegister,
  onForEmployers,
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Authentication & Profile state
  const { user, logout, savedJobIds, openAuthModal } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Dropdown states
  const [jobsOpen, setJobsOpen] = useState(false);
  const [internshipsOpen, setInternshipsOpen] = useState(false);

  // Refs for outside click handling and hover timeouts
  const jobsRef = useRef<HTMLDivElement>(null);
  const internshipsRef = useRef<HTMLDivElement>(null);
  const jobsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const internshipsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleJobsEnter = () => {
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    if (internshipsTimeoutRef.current) clearTimeout(internshipsTimeoutRef.current);
    setJobsOpen(true);
    setInternshipsOpen(false);
  };

  const handleJobsLeave = () => {
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    jobsTimeoutRef.current = setTimeout(() => {
      setJobsOpen(false);
    }, 220);
  };

  const handleInternshipsEnter = () => {
    if (internshipsTimeoutRef.current) clearTimeout(internshipsTimeoutRef.current);
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    setInternshipsOpen(true);
    setJobsOpen(false);
  };

  const handleInternshipsLeave = () => {
    if (internshipsTimeoutRef.current) clearTimeout(internshipsTimeoutRef.current);
    internshipsTimeoutRef.current = setTimeout(() => {
      setInternshipsOpen(false);
    }, 220);
  };

  // Close dropdowns on outside click & cleanup timers
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (jobsRef.current && !jobsRef.current.contains(target)) {
        setJobsOpen(false);
      }
      if (internshipsRef.current && !internshipsRef.current.contains(target)) {
        setInternshipsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
      if (internshipsTimeoutRef.current) clearTimeout(internshipsTimeoutRef.current);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onOpenSearch) {
      onOpenSearch(searchQuery);
    }
    if (searchQuery.trim()) {
      router.push(`/jobs?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/jobs');
    }
  };

  const jobCategories = [
    { label: 'Engineering & Tech', desc: 'Frontend, Backend, AI & DevOps', badge: '84 Roles' },
    { label: 'Product & Design', desc: 'UI/UX, Product Management & Design Systems', badge: '28 Roles' },
    { label: 'Growth & Marketing', desc: 'SEO, Content, Brand & User Acquisition', badge: '19 Roles' },
    { label: 'Operations & Finance', desc: 'Compliance, Strategy, Analytics', badge: '15 Roles' },
  ];

  const internshipCategories = [
    { label: 'Engineering & Tech', desc: 'Web development, APIs, Cloud systems', badge: 'Fast Track' },
    { label: 'AI & Data Science', desc: 'Machine learning, model evaluations & data', badge: 'New' },
    { label: 'Product & Design', desc: 'Feature specs, UI wireframes & prototypes', badge: 'Hot' },
    { label: 'Growth & Marketing', desc: 'Brand expansion, SEO & community growth', badge: 'Trending' },
  ];

  const triggerJobsAction = (category?: string) => {
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    setJobsOpen(false);
    if (onOpenJobs) {
      onOpenJobs(category);
    } else {
      if (category && category !== 'all') {
        router.push(`/jobs?category=${encodeURIComponent(category)}`);
      } else {
        router.push('/jobs');
      }
    }
  };

  const triggerInternshipsAction = (category?: string) => {
    if (internshipsTimeoutRef.current) clearTimeout(internshipsTimeoutRef.current);
    setInternshipsOpen(false);
    if (onOpenInternships) {
      onOpenInternships(category);
    } else {
      if (category && category !== 'all') {
        router.push(`/internships?category=${encodeURIComponent(category)}`);
      } else {
        router.push('/internships');
      }
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: '18px',
        left: 0,
        right: 0,
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 24px',
        pointerEvents: 'none',
      }}
    >
      {/* ── Skye Bioscience Floating Pill Container ── */}
      <header
        style={{
          pointerEvents: 'auto',
          width: '100%',
          maxWidth: '1240px',
          height: '58px',
          backgroundColor: 'rgba(255, 255, 255, 0.82)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '24px',
          border: '1px solid rgba(255, 255, 255, 0.75)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 28px',
          transition: 'box-shadow 0.2s ease, background-color 0.2s ease',
          userSelect: 'none',
          position: 'relative',
        }}
      >
        {/* ── Left Side: Skye Careers Brand Logo (Redirects to Homepage) ── */}
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            textDecoration: 'none',
            transition: 'opacity 0.15s ease',
            flex: '0 0 auto',
          }}
          title="Skye Careers Home"
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.78')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
          {/* skye Vector Logo */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              color: '#171A40',
              marginRight: '1px',
            }}
          >
            <svg
              version="1.1"
              viewBox="0 0 103 34.4"
              style={{
                height: '21px',
                width: 'auto',
                fill: '#171A40',
                display: 'block',
              }}
              aria-label="Skye Logo"
            >
              <path d="M15,19.8h0s-4.9-.5-4.9-.5c-2.4-.3-3-1.2-3-2.3s1.2-2.5,4.2-2.5,4.4,1.3,4.6,3.2h6.5c-.4-5-4.7-7.4-11.1-7.4S.6,12.5.6,17.6s2.4,6.1,6.8,6.6l5.3.6c2.6.3,3.3,1.3,3.3,2.7s-1.1,2.6-4.2,2.6-5.2-1.7-5.4-3.9H0c.1,4.3,3.3,8.2,11.7,8.2s11-3.1,11-7.6-2.1-6.4-7.7-7.1Z" />
              <path d="M61.5.9l-3.8,9.2-3.5-9.2h-18.7v5.8h12.9l4.3,7.8h4l-2.2,6.2h-8.5l4.4,5.3h2.4c5.2,0,7.3-2.9,9.2-8.4L68.1.9h-6.7Z" />
              <path d="M92,12c0-6.4-3.3-12-12.2-12s-12.7,5.5-12.7,12.1,3.5,12.2,12.7,12.2,11.5-4,12.2-7.6h-6.7c-.7,1.7-2.3,3-5.3,3s-5.6-1.4-6-5.7h18c0-.5,0-1.1,0-1.8ZM74,9.7c.6-3.9,2.5-5.2,5.9-5.2s5.2,1.7,5.5,5.2h-11.4Z" />
              <polygon points="47.5 14.5 45.4 11.3 41 11.3 32 20.2 32 .9 25 .9 25 33.7 32 33.7 32 28.2 36.1 24.5 42.9 33.6 49.1 33.7 49.1 30.9 41 20.6 47.5 14.5" />
              <rect x="95.9" y=".9" width="7.1" height="6.9" />
            </svg>
          </div>

          {/* Careers text */}
          <span
            style={{
              fontSize: '1.24rem',
              fontWeight: 350,
              color: '#171A40',
              fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              letterSpacing: '-0.02em',
              lineHeight: 1,
            }}
          >
            Careers
          </span>
        </Link>

        {/* ── Center: Beautifully Positioned Command Search Bar ── */}
        <div
          style={{
            flex: '1 1 auto',
            display: 'flex',
            justifyContent: 'center',
            padding: '0 20px',
          }}
        >
          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: searchFocused ? '#ffffff' : 'rgba(23, 26, 64, 0.05)',
              border: '1px solid',
              borderColor: searchFocused ? '#246BE1' : 'rgba(23, 26, 64, 0.12)',
              borderRadius: '9999px',
              padding: '6px 14px 6px 12px',
              gap: '10px',
              width: '100%',
              maxWidth: searchFocused ? '380px' : '330px',
              boxShadow: searchFocused
                ? '0 0 0 3px rgba(36, 107, 225, 0.15), 0 2px 8px rgba(0, 0, 0, 0.04)'
                : '0 1px 2px rgba(0, 0, 0, 0.02)',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              cursor: 'text',
            }}
          >
            {/* Search Icon */}
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#545B82"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>

            {/* Input field */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search jobs, internships, roles..."
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: '0.88rem',
                color: '#171A40',
                width: '100%',
                padding: 0,
                fontFamily: 'inherit',
              }}
            />
          </form>
        </div>

        {/* ── Right Side: Jobs ∨ and Internships ∨ with Rich Dropdowns ── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            flex: '0 0 auto',
          }}
        >
          {/* ── 1. Jobs Dropdown ── */}
          <div
            ref={jobsRef}
            style={{ position: 'relative' }}
            onMouseEnter={handleJobsEnter}
            onMouseLeave={handleJobsLeave}
          >
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (!jobsOpen) {
                  handleJobsEnter();
                } else {
                  triggerJobsAction();
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                color: jobsOpen || pathname === '/jobs' ? '#171A40' : '#2D3357',
                fontWeight: jobsOpen || pathname === '/jobs' ? 600 : 500,
                fontSize: '0.96rem',
                cursor: 'pointer',
                letterSpacing: '-0.01em',
                padding: '8px 6px',
                position: 'relative',
                transition: 'color 0.15s ease',
              }}
            >
              <span>Jobs</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  transform: jobsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <svg
                  width="9"
                  height="5"
                  viewBox="0 0 37 20"
                  fill="none"
                  stroke="#171A40"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="2 2 18.5 17 35 2" />
                </svg>
              </span>
              {/* Active / Hover Underline */}
              <span
                style={{
                  position: 'absolute',
                  bottom: 2,
                  left: 0,
                  width: jobsOpen || pathname === '/jobs' ? '100%' : '0%',
                  height: '2px',
                  backgroundColor: '#171A40',
                  borderRadius: '2px',
                  transition: 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            </div>

            {/* Jobs Dropdown Menu with Hover Bridge */}
            {jobsOpen && (
              <div
                onMouseEnter={handleJobsEnter}
                onMouseLeave={handleJobsLeave}
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  paddingTop: '10px',
                  zIndex: 1020,
                }}
              >
                <div
                  style={{
                    width: '320px',
                    backgroundColor: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(24px)',
                    WebkitBackdropFilter: 'blur(24px)',
                    border: '1px solid rgba(23, 26, 64, 0.1)',
                    borderRadius: '16px',
                    padding: '8px',
                    boxShadow: '0 16px 36px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.04)',
                    animation: 'fadeInMenu 0.15s ease',
                  }}
                >
                  <div
                    onClick={() => triggerJobsAction('all')}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(36, 107, 225, 0.08)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(36, 107, 225, 0.15)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(36, 107, 225, 0.08)')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1rem' }}>💼</span>
                      <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#246BE1' }}>
                        All Jobs (146+ Open)
                      </span>
                    </div>
                    <span style={{ color: '#246BE1', fontSize: '0.9rem', fontWeight: 700 }}>→</span>
                  </div>

                  <div
                    style={{
                      padding: '6px 12px 4px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: '#94a3b8',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Browse by Category
                  </div>

                  {jobCategories.map((cat) => (
                    <div
                      key={cat.label}
                      onClick={() => triggerJobsAction(cat.label)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(36, 107, 225, 0.07)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#171A40' }}>{cat.label}</span>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            color: '#246BE1',
                            backgroundColor: 'rgba(36, 107, 225, 0.1)',
                            padding: '2px 8px',
                            borderRadius: '9999px',
                          }}
                        >
                          {cat.badge}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{cat.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── 2. Internships Dropdown ── */}
          <div
            ref={internshipsRef}
            style={{ position: 'relative' }}
            onMouseEnter={handleInternshipsEnter}
            onMouseLeave={handleInternshipsLeave}
          >
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (!internshipsOpen) {
                  handleInternshipsEnter();
                } else {
                  triggerInternshipsAction();
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                color: internshipsOpen || pathname === '/internships' ? '#171A40' : '#2D3357',
                fontWeight: internshipsOpen || pathname === '/internships' ? 600 : 500,
                fontSize: '0.96rem',
                cursor: 'pointer',
                letterSpacing: '-0.01em',
                padding: '8px 6px',
                position: 'relative',
                transition: 'color 0.15s ease',
              }}
            >
              <span>Internships</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  transform: internshipsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <svg
                  width="9"
                  height="5"
                  viewBox="0 0 37 20"
                  fill="none"
                  stroke="#171A40"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="2 2 18.5 17 35 2" />
                </svg>
              </span>
              {/* Active / Hover Underline */}
              <span
                style={{
                  position: 'absolute',
                  bottom: 2,
                  left: 0,
                  width: internshipsOpen || pathname === '/internships' ? '100%' : '0%',
                  height: '2px',
                  backgroundColor: '#171A40',
                  borderRadius: '2px',
                  transition: 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            </div>

            {/* Internships Dropdown Menu with Hover Bridge */}
            {internshipsOpen && (
              <div
                onMouseEnter={handleInternshipsEnter}
                onMouseLeave={handleInternshipsLeave}
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  paddingTop: '10px',
                  zIndex: 1020,
                }}
              >
                <div
                  style={{
                    width: '320px',
                    backgroundColor: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(24px)',
                    WebkitBackdropFilter: 'blur(24px)',
                    border: '1px solid rgba(23, 26, 64, 0.1)',
                    borderRadius: '16px',
                    padding: '8px',
                    boxShadow: '0 16px 36px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.04)',
                    animation: 'fadeInMenu 0.15s ease',
                  }}
                >
                  <div
                    onClick={() => triggerInternshipsAction('all')}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(16, 185, 129, 0.08)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.15)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.08)')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1rem' }}>🎓</span>
                      <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#059669' }}>
                        All Internships (Cohorts 2026)
                      </span>
                    </div>
                    <span style={{ color: '#059669', fontSize: '0.9rem', fontWeight: 700 }}>→</span>
                  </div>

                  <div
                    style={{
                      padding: '6px 12px 4px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: '#94a3b8',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Featured Tracks
                  </div>

                  {internshipCategories.map((cat) => (
                    <div
                      key={cat.label}
                      onClick={() => triggerInternshipsAction(cat.label)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.07)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#171A40' }}>{cat.label}</span>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            color: '#059669',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            padding: '2px 8px',
                            borderRadius: '9999px',
                          }}
                        >
                          {cat.badge}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{cat.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── 3. Saved Jobs Shortcut ── */}
          <Link
            href="/saved-jobs"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              textDecoration: 'none',
              color: pathname === '/saved-jobs' ? '#1d4ed8' : '#2D3357',
              fontWeight: pathname === '/saved-jobs' ? 650 : 500,
              fontSize: '0.94rem',
              padding: '6px 10px',
              borderRadius: '8px',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(23, 26, 64, 0.04)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span>Saved</span>
            {user && savedJobIds && savedJobIds.length > 0 && (
              <span
                style={{
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '9999px',
                }}
              >
                {savedJobIds.length}
              </span>
            )}
          </Link>

          {/* ── 4. Authentication / User Profile Actions ── */}
          {user ? (
            <div ref={userMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'none',
                  border: '1px solid rgba(37, 99, 235, 0.3)',
                  backgroundColor: 'rgba(37, 99, 235, 0.06)',
                  borderRadius: '9999px',
                  padding: '5px 14px 5px 6px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {/* User avatar circle */}
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#2563eb',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.84rem',
                    fontWeight: 750,
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: '0.88rem', fontWeight: 650, color: '#171A40' }}>
                  {user.name.split(' ')[0]}
                </span>
                <svg width="8" height="5" viewBox="0 0 37 20" fill="none" stroke="#171A40" strokeWidth="4">
                  <polyline points="2 2 18.5 17 35 2" />
                </svg>
              </button>

              {/* User Dropdown */}
              {userMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '8px',
                    width: '220px',
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    boxShadow: '0 16px 36px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.04)',
                    border: '1px solid rgba(23, 26, 64, 0.1)',
                    padding: '8px',
                    zIndex: 1050,
                  }}
                >
                  <div style={{ padding: '8px 12px 10px', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#171A40' }}>{user.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {user.email}
                    </div>
                  </div>

                  <Link
                    href="/saved-jobs"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      fontSize: '0.88rem',
                      color: '#1e293b',
                      textDecoration: 'none',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span>⭐</span>
                    <span>Saved Opportunities</span>
                  </Link>

                  <button
                    type="button"
                    onClick={async () => {
                      setUserMenuOpen(false);
                      await logout();
                      router.push('/');
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      fontSize: '0.88rem',
                      color: '#dc2626',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fef2f2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span>🚪</span>
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  if (onLogin) onLogin();
                  else openAuthModal('login');
                }}
                style={{
                  padding: '7px 16px',
                  borderRadius: '9999px',
                  border: '1.5px solid #2563eb',
                  backgroundColor: 'transparent',
                  color: '#2563eb',
                  fontSize: '0.9rem',
                  fontWeight: 650,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#eff6ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onRegister) onRegister();
                  else openAuthModal('signup');
                }}
                style={{
                  padding: '8px 18px',
                  borderRadius: '9999px',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: '0.9rem',
                  fontWeight: 650,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1d4ed8';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                }}
              >
                Register
              </button>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}
