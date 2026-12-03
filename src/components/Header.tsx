'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Bookmark, ChevronDown, LogOut, ArrowUpRight } from 'lucide-react';
import { useAuth } from '@/components/authentations';
import SignalLogo from '@/components/signal/SignalLogo';
import MobileNavigation from '@/components/signal/MobileNavigation';

export interface HeaderProps {
  onOpenJobs?: (category?: string) => void;
  onOpenInternships?: (category?: string) => void;
  onOpenSearch?: (query?: string) => void;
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
  onLogin,
  onStartForFree,
  onRegister,
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { user, logout, savedJobIds, openAuthModal } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const [jobsOpen, setJobsOpen] = useState(false);
  const [internshipsOpen, setInternshipsOpen] = useState(false);

  const jobsRef = useRef<HTMLDivElement>(null);
  const internshipsRef = useRef<HTMLDivElement>(null);
  const jobsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const internshipsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Light navbar when scrolled OR on light-themed pages (non-home routes)
  const isLightHeader = scrolled || pathname !== '/';

  const handleJobsEnter = () => {
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    if (internshipsTimeoutRef.current) clearTimeout(internshipsTimeoutRef.current);
    setJobsOpen(true);
    setInternshipsOpen(false);
  };

  const handleJobsLeave = () => {
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    jobsTimeoutRef.current = setTimeout(() => setJobsOpen(false), 200);
  };

  const handleInternshipsEnter = () => {
    if (internshipsTimeoutRef.current) clearTimeout(internshipsTimeoutRef.current);
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    setInternshipsOpen(true);
    setJobsOpen(false);
  };

  const handleInternshipsLeave = () => {
    if (internshipsTimeoutRef.current) clearTimeout(internshipsTimeoutRef.current);
    internshipsTimeoutRef.current = setTimeout(() => setInternshipsOpen(false), 200);
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (jobsRef.current && !jobsRef.current.contains(target)) setJobsOpen(false);
      if (internshipsRef.current && !internshipsRef.current.contains(target)) setInternshipsOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(target)) setUserMenuOpen(false);
    }
    function handleShortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    function handleScroll() {
      setScrolled(window.scrollY > 20);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleShortcut);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleShortcut);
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
    { label: 'Engineering & Tech', desc: 'Frontend, Backend, AI & DevOps', tag: '01' },
    { label: 'AI & Data Science', desc: 'Machine Learning, NLP & Analytics', tag: '02' },
    { label: 'Product & Design', desc: 'UI/UX, Product & Design Systems', tag: '03' },
    { label: 'Growth & Marketing', desc: 'SEO, Content, Brand & Acquisition', tag: '04' },
    { label: 'Operations & Finance', desc: 'Compliance, Strategy & Analytics', tag: '05' },
  ];

  const internshipCategories = [
    { label: 'Engineering & Tech', desc: 'Web apps, APIs & Cloud systems', tag: '01' },
    { label: 'AI & Data Science', desc: 'ML, model evaluation & pipelines', tag: '02' },
    { label: 'Product & Design', desc: 'Specs, wireframes & prototypes', tag: '03' },
    { label: 'Growth & Marketing', desc: 'Brand, SEO & community growth', tag: '04' },
  ];

  const triggerJobsAction = (category?: string) => {
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    setJobsOpen(false);
    if (onOpenJobs) {
      onOpenJobs(category);
    } else {
      router.push(category ? `/jobs?category=${encodeURIComponent(category)}` : '/jobs');
    }
  };

  const triggerInternshipsAction = (category?: string) => {
    if (internshipsTimeoutRef.current) clearTimeout(internshipsTimeoutRef.current);
    setInternshipsOpen(false);
    if (onOpenInternships) {
      onOpenInternships(category);
    } else {
      router.push(category ? `/internships?category=${encodeURIComponent(category)}` : '/internships');
    }
  };

  const isDiscoverActive = pathname === '/';
  const isJobsActive = pathname?.startsWith('/jobs');
  const isInternshipsActive = pathname?.startsWith('/internships');
  const isSavedActive = pathname?.startsWith('/saved-jobs');

  const navBtnStyle = (active: boolean): React.CSSProperties => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '7px 12px',
    borderRadius: '8px',
    border: '1px solid',
    borderColor: active
      ? isLightHeader
        ? '#E5E7E1'
        : 'rgba(197,255,101,0.35)'
      : 'transparent',
    backgroundColor: active
      ? isLightHeader
        ? '#F5F4EF'
        : 'rgba(197,255,101,0.1)'
      : 'transparent',
    color: active
      ? isLightHeader
        ? '#171B18'
        : '#C5FF65'
      : isLightHeader
      ? '#555E57'
      : '#B6BDB6',
    fontSize: '0.88rem',
    fontWeight: active ? 600 : 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  });

  const dropdownStyle: React.CSSProperties = {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    left: 0,
    width: '320px',
    backgroundColor: isLightHeader ? '#FFFFFF' : '#15191A',
    border: isLightHeader ? '1px solid #E5E7E1' : '1px solid rgba(255,255,255,0.12)',
    borderRadius: '14px',
    boxShadow: isLightHeader ? '0 16px 40px rgba(23,27,24,0.1)' : '0 20px 48px rgba(0,0,0,0.55)',
    padding: '10px',
    zIndex: 1100,
    animation: 'fadeInMenu 0.14s ease',
  };

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          width: '100%',
          backgroundColor: isLightHeader ? 'rgba(255, 255, 255, 0.96)' : 'rgba(11, 13, 14, 0.9)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderBottom: isLightHeader ? '1px solid #E5E7E1' : '1px solid rgba(255,255,255,0.1)',
          boxShadow: scrolled ? '0 4px 20px rgba(23, 27, 24, 0.06)' : 'none',
          transition: 'background-color 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease',
        }}
      >
        <div
          style={{
            maxWidth: '1320px',
            margin: '0 auto',
            padding: '0 24px',
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          {/* Left: Brand + Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <SignalLogo size="md" variant={isLightHeader ? 'light' : 'dark'} />
            </Link>

            <nav className="sig-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Link href="/" style={navBtnStyle(isDiscoverActive)}>
                Discover
              </Link>

              {/* Explore Jobs Dropdown */}
              <div
                ref={jobsRef}
                onMouseEnter={handleJobsEnter}
                onMouseLeave={handleJobsLeave}
                style={{ position: 'relative' }}
              >
                <button
                  type="button"
                  onClick={() => triggerJobsAction()}
                  style={navBtnStyle(Boolean(isJobsActive))}
                >
                  Explore Jobs
                  <ChevronDown size={14} style={{ opacity: 0.7 }} />
                </button>

                {jobsOpen && (
                  <div style={dropdownStyle}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 10px 8px',
                        borderBottom: isLightHeader ? '1px solid #E5E7E1' : '1px solid rgba(255,255,255,0.08)',
                        marginBottom: '6px',
                      }}
                    >
                      <span
                        className="sig-mono"
                        style={{
                          fontSize: '0.75rem',
                          color: isLightHeader ? '#737B75' : '#B6BDB6',
                          textTransform: 'uppercase',
                        }}
                      >
                        Job Tracks
                      </span>
                      <button
                        type="button"
                        onClick={() => triggerJobsAction()}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: isLightHeader ? '#171B18' : '#C5FF65',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}
                      >
                        All jobs <ArrowUpRight size={13} />
                      </button>
                    </div>
                    {jobCategories.map((cat) => (
                      <button
                        key={cat.label}
                        type="button"
                        onClick={() => triggerJobsAction(cat.label)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '9px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          backgroundColor: 'transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '10px',
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = isLightHeader ? '#F5F4EF' : '#1C2222')
                        }
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <span
                          className="sig-mono"
                          style={{
                            fontSize: '0.75rem',
                            color: isLightHeader ? '#555E57' : '#C5FF65',
                            fontWeight: 700,
                            paddingTop: '2px',
                          }}
                        >
                          {cat.tag}
                        </span>
                        <div>
                          <div style={{ fontSize: '0.88rem', fontWeight: 600, color: isLightHeader ? '#171B18' : '#F5F5F0' }}>
                            {cat.label}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: isLightHeader ? '#555E57' : '#B6BDB6' }}>
                            {cat.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Link href="/jobs?workMode=Remote" style={navBtnStyle(false)}>
                Remote
              </Link>

              {/* Internships Dropdown */}
              <div
                ref={internshipsRef}
                onMouseEnter={handleInternshipsEnter}
                onMouseLeave={handleInternshipsLeave}
                style={{ position: 'relative' }}
              >
                <button
                  type="button"
                  onClick={() => triggerInternshipsAction()}
                  style={navBtnStyle(Boolean(isInternshipsActive))}
                >
                  Internships
                  <ChevronDown size={14} style={{ opacity: 0.7 }} />
                </button>

                {internshipsOpen && (
                  <div style={dropdownStyle}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 10px 8px',
                        borderBottom: isLightHeader ? '1px solid #E5E7E1' : '1px solid rgba(255,255,255,0.08)',
                        marginBottom: '6px',
                      }}
                    >
                      <span
                        className="sig-mono"
                        style={{
                          fontSize: '0.75rem',
                          color: isLightHeader ? '#737B75' : '#B6BDB6',
                          textTransform: 'uppercase',
                        }}
                      >
                        Internship Cohorts
                      </span>
                      <button
                        type="button"
                        onClick={() => triggerInternshipsAction()}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: isLightHeader ? '#171B18' : '#C5FF65',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}
                      >
                        All tracks <ArrowUpRight size={13} />
                      </button>
                    </div>
                    {internshipCategories.map((cat) => (
                      <button
                        key={cat.label}
                        type="button"
                        onClick={() => triggerInternshipsAction(cat.label)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '9px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          backgroundColor: 'transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '10px',
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = isLightHeader ? '#F5F4EF' : '#1C2222')
                        }
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <span
                          className="sig-mono"
                          style={{
                            fontSize: '0.75rem',
                            color: isLightHeader ? '#555E57' : '#C5FF65',
                            fontWeight: 700,
                            paddingTop: '2px',
                          }}
                        >
                          {cat.tag}
                        </span>
                        <div>
                          <div style={{ fontSize: '0.88rem', fontWeight: 600, color: isLightHeader ? '#171B18' : '#F5F5F0' }}>
                            {cat.label}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: isLightHeader ? '#555E57' : '#B6BDB6' }}>
                            {cat.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Link href="/saved-jobs" style={navBtnStyle(Boolean(isSavedActive))}>
                <Bookmark size={14} />
                Saved
                {savedJobIds.length > 0 && (
                  <span
                    className="sig-mono"
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      backgroundColor: '#C5FF65',
                      color: '#171B18',
                      padding: '0 6px',
                      borderRadius: '999px',
                    }}
                  >
                    {savedJobIds.length}
                  </span>
                )}
              </Link>
            </nav>
          </div>

          {/* Right: Command Search + Auth */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <form
              onSubmit={handleSearchSubmit}
              className="sig-hide-mobile"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: isLightHeader ? '#FAFAF7' : '#15191A',
                border: '1px solid',
                borderColor: searchFocused
                  ? isLightHeader
                    ? '#171B18'
                    : 'rgba(197,255,101,0.5)'
                  : isLightHeader
                  ? '#E5E7E1'
                  : 'rgba(255,255,255,0.1)',
                borderRadius: '10px',
                padding: '6px 10px',
                width: searchFocused ? '260px' : '215px',
                transition: 'width 0.2s ease, border-color 0.15s ease, background-color 0.2s ease',
              }}
            >
              <Search size={14} color={isLightHeader ? '#737B75' : '#B6BDB6'} />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Search roles, skills..."
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: isLightHeader ? '#171B18' : '#F5F5F0',
                  fontSize: '0.85rem',
                  width: '100%',
                }}
              />
              <span
                className="sig-mono"
                style={{
                  fontSize: '0.75rem',
                  color: isLightHeader ? '#737B75' : '#B6BDB6',
                  border: isLightHeader ? '1px solid #E5E7E1' : '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '5px',
                  padding: '0 5px',
                  flexShrink: 0,
                }}
              >
                ⌘K
              </span>
            </form>

            {user ? (
              <div ref={userMenuRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '5px 10px',
                    borderRadius: '10px',
                    border: isLightHeader ? '1px solid #E5E7E1' : '1px solid rgba(255,255,255,0.14)',
                    backgroundColor: isLightHeader ? '#FAFAF7' : '#15191A',
                    color: isLightHeader ? '#171B18' : '#F5F5F0',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '6px',
                      backgroundColor: '#C5FF65',
                      color: '#171B18',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                    }}
                  >
                    {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                  <span className="sig-hide-mobile">{user.name?.split(' ')[0] || 'Account'}</span>
                  <ChevronDown size={14} color={isLightHeader ? '#555E57' : '#B6BDB6'} />
                </button>

                {userMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: '225px',
                      backgroundColor: isLightHeader ? '#FFFFFF' : '#15191A',
                      border: isLightHeader ? '1px solid #E5E7E1' : '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      boxShadow: isLightHeader ? '0 16px 40px rgba(23,27,24,0.1)' : '0 20px 44px rgba(0,0,0,0.6)',
                      padding: '8px',
                      zIndex: 1100,
                      animation: 'fadeInMenu 0.14s ease',
                    }}
                  >
                    <div
                      style={{
                        padding: '8px 10px',
                        borderBottom: isLightHeader ? '1px solid #E5E7E1' : '1px solid rgba(255,255,255,0.08)',
                        marginBottom: '6px',
                      }}
                    >
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: isLightHeader ? '#171B18' : '#F5F5F0' }}>
                        {user.name}
                      </div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: isLightHeader ? '#555E57' : '#B6BDB6',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {user.email}
                      </div>
                    </div>
                    <Link
                      href="/saved-jobs"
                      onClick={() => setUserMenuOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        color: isLightHeader ? '#171B18' : '#F5F5F0',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <Bookmark size={14} color={isLightHeader ? '#171B18' : '#C5FF65'} /> Saved Jobs
                      </span>
                      <span className="sig-mono" style={{ fontSize: '0.78rem', color: isLightHeader ? '#555E57' : '#B6BDB6' }}>
                        {savedJobIds.length}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        setUserMenuOpen(false);
                        await logout();
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'transparent',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        color: '#DC2626',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => (onLogin ? onLogin() : openAuthModal('login'))}
                  className={isLightHeader ? 'sig-btn-secondary' : 'sig-btn-dark-secondary'}
                  style={{ padding: '7px 14px', fontSize: '0.85rem' }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartForFree ? onStartForFree() : onRegister ? onRegister() : openAuthModal('signup')
                  }
                  className="sig-btn-primary"
                  style={{ padding: '7px 14px', fontSize: '0.85rem' }}
                >
                  Join Skye Careers
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div style={{ height: '64px' }} aria-hidden="true" />

      <MobileNavigation />
    </>
  );
}
