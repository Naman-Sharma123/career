'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  Bookmark,
  ChevronDown,
  LogOut,
  ArrowUpRight,
  Compass,
  User,
  FileText,
  ScanSearch,
  Flame,
  Send,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/components/authentations';
import SignalLogo from '@/components/signal/SignalLogo';
import MobileNavigation from '@/components/signal/MobileNavigation';
import AvatarPickerModal from '@/components/portal/AvatarPickerModal';
import QuickSearchModal from '@/components/QuickSearchModal';
import SearchSuggestionsDropdown from '@/components/SearchSuggestionsDropdown';
import {
  AVATAR_EVENT_NAME,
  DEFAULT_AVATAR_URL,
  getStoredAvatarUrl,
  setStoredAvatarUrl,
} from '@/lib/avatars';
import { fetchLiveJobs, prefetchJobs } from '@/lib/api';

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

  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [shortcutLabel, setShortcutLabel] = useState('Ctrl K');
  const [navSearchQuery, setNavSearchQuery] = useState('');
  const [navSearchFocused, setNavSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const navSearchInputRef = useRef<HTMLInputElement>(null);

  const { user, logout, savedJobIds, openAuthModal } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [jobsOpen, setJobsOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(DEFAULT_AVATAR_URL);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const userMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const jobsRef = useRef<HTMLDivElement>(null);
  const jobsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isLightHeader = scrolled || pathname !== '/';
  const showExpandedSearch = pathname !== '/' || scrolledPastHero;

  // Detect macOS vs Windows/Linux for accurate shortcut badge
  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      const isMac = /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent || '');
      setShortcutLabel(isMac ? '⌘ K' : 'Ctrl K');
    }
  }, []);

  useEffect(() => {
    setAvatarUrl(getStoredAvatarUrl());
    const onAvatarChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setAvatarUrl(detail);
    };
    window.addEventListener(AVATAR_EVENT_NAME, onAvatarChange);
    return () => window.removeEventListener(AVATAR_EVENT_NAME, onAvatarChange);
  }, []);

  // Always hydrate persisted user avatar from Neon DB when signed in so it never resets
  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch('/api/profile', { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const dbAvatar = json?.profile?.avatarUrl;
        if (active && dbAvatar && typeof dbAvatar === 'string') {
          setAvatarUrl(dbAvatar);
          setStoredAvatarUrl(dbAvatar);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const handleSelectAvatar = async (nextUrl: string) => {
    setAvatarUrl(nextUrl);
    setStoredAvatarUrl(nextUrl);
    if (user) {
      try {
        await fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ avatarUrl: nextUrl }),
        });
      } catch {
        // local avatar already updated
      }
    }
  };

  const handleUserMenuEnter = () => {
    if (userMenuTimeoutRef.current) clearTimeout(userMenuTimeoutRef.current);
    setUserMenuOpen(true);
  };

  const handleUserMenuLeave = () => {
    if (userMenuTimeoutRef.current) clearTimeout(userMenuTimeoutRef.current);
    userMenuTimeoutRef.current = setTimeout(() => setUserMenuOpen(false), 180);
  };

  const handleJobsEnter = () => {
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    prefetchJobs(80);
    setJobsOpen(true);
  };

  const handleJobsLeave = () => {
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
    jobsTimeoutRef.current = setTimeout(() => setJobsOpen(false), 180);
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (jobsRef.current && !jobsRef.current.contains(target)) setJobsOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(target)) setUserMenuOpen(false);
    }
    function handleShortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.innerWidth >= 768 && (pathname !== '/' || window.scrollY > 360)) {
          navSearchInputRef.current?.focus();
        } else {
          setQuickSearchOpen(true);
        }
      }
    }
    function handleScroll() {
      const y = window.scrollY;
      setScrolled(y > 20);
      setScrolledPastHero(y > 360);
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
      if (userMenuTimeoutRef.current) clearTimeout(userMenuTimeoutRef.current);
    };
  }, [pathname]);

  const handleNavSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = navSearchQuery.trim();
    if (onOpenSearch) onOpenSearch(q);
    if (q) {
      fetchLiveJobs({ search: q, limit: 80, page: 1 }).catch(() => {});
      router.push(`/jobs?q=${encodeURIComponent(q)}`);
    } else {
      prefetchJobs(80);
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

  const profileMenuLinks = [
    { href: '/profile', label: 'Profile Portal', icon: User },
    { href: '/resume', label: 'Resume Studio', icon: FileText },
    { href: '/ats', label: 'ATS Checker', icon: ScanSearch },
    { href: '/discover', label: 'Quick Swipe', icon: Flame, badge: 'NEW' },
    { href: '/applications', label: 'Applications', icon: Send },
    { href: '/internships', label: 'Internships', icon: GraduationCap },
    { href: '/saved-jobs', label: 'Saved Jobs', icon: Bookmark, count: savedJobIds.length },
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

  const isJobsActive = pathname?.startsWith('/jobs');
  const isSavedActive = pathname?.startsWith('/saved-jobs');

  const menuBg = isLightHeader ? '#FFFFFF' : '#141819';
  const menuBorder = isLightHeader ? '#E5E7E1' : 'rgba(255,255,255,0.12)';
  const menuText = isLightHeader ? '#171B18' : '#F5F5F0';
  const menuMuted = isLightHeader ? '#555E57' : '#B6BDB6';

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
          borderBottom: isLightHeader ? '1px solid #E5E7E1' : '1px solid rgba(255,255,255,0.09)',
          boxShadow: scrolled ? '0 4px 20px rgba(23, 27, 24, 0.06)' : 'none',
          transition: 'background-color 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease',
        }}
      >
        <div
          style={{
            maxWidth: '1320px',
            margin: '0 auto',
            padding: '0 24px',
            height: '66px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
          }}
        >
          {/* Left: Logo + Simple Jobs Link */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexShrink: 0 }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
              <SignalLogo size="md" variant={isLightHeader ? 'light' : 'dark'} />
            </Link>

            <div
              ref={jobsRef}
              className="sig-hide-mobile"
              onMouseEnter={handleJobsEnter}
              onMouseLeave={handleJobsLeave}
              style={{ position: 'relative' }}
            >
              <button
                type="button"
                onClick={() => triggerJobsAction()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid',
                  borderColor: isJobsActive
                    ? isLightHeader
                      ? '#E5E7E1'
                      : 'rgba(197,255,101,0.35)'
                    : 'transparent',
                  backgroundColor: isJobsActive
                    ? isLightHeader
                      ? '#F5F4EF'
                      : 'rgba(197,255,101,0.1)'
                    : 'transparent',
                  color: isJobsActive
                    ? isLightHeader
                      ? '#171B18'
                      : '#C5FF65'
                    : isLightHeader
                    ? '#171B18'
                    : '#F5F5F0',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Jobs
                <ChevronDown size={14} style={{ opacity: 0.7 }} />
              </button>

              {jobsOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    width: '320px',
                    backgroundColor: menuBg,
                    border: `1px solid ${menuBorder}`,
                    borderRadius: '16px',
                    boxShadow: isLightHeader
                      ? '0 16px 40px rgba(23,27,24,0.12)'
                      : '0 20px 48px rgba(0,0,0,0.58)',
                    padding: '10px',
                    zIndex: 1100,
                    animation: 'fadeInMenu 0.14s ease',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '6px 10px 8px',
                      borderBottom: `1px solid ${menuBorder}`,
                      marginBottom: '6px',
                    }}
                  >
                    <span className="sig-mono" style={{ fontSize: '0.72rem', color: menuMuted, textTransform: 'uppercase' }}>
                      Explore Roles
                    </span>
                    <button
                      type="button"
                      onClick={() => triggerJobsAction()}
                      style={{
                        border: 'none',
                        background: 'none',
                        color: isLightHeader ? '#171B18' : '#C5FF65',
                        fontSize: '0.78rem',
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

                  {/* Quick links row */}
                  <div style={{ display: 'flex', gap: '6px', padding: '0 4px 8px', borderBottom: `1px solid ${menuBorder}`, marginBottom: '6px' }}>
                    <Link
                      href="/jobs?workMode=Remote"
                      onClick={() => setJobsOpen(false)}
                      style={{
                        flex: 1,
                        textAlign: 'center',
                        padding: '6px 8px',
                        borderRadius: '8px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        backgroundColor: isLightHeader ? '#F5F4EF' : '#1C2222',
                        color: menuText,
                      }}
                    >
                      Remote
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setJobsOpen(false);
                        if (onOpenInternships) onOpenInternships();
                        else router.push('/internships');
                      }}
                      style={{
                        flex: 1,
                        padding: '6px 8px',
                        borderRadius: '8px',
                        border: 'none',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        backgroundColor: isLightHeader ? '#F5F4EF' : '#1C2222',
                        color: menuText,
                        cursor: 'pointer',
                      }}
                    >
                      Internships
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
                        padding: '8px 10px',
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
                          fontSize: '0.72rem',
                          color: isLightHeader ? '#555E57' : '#C5FF65',
                          fontWeight: 700,
                          paddingTop: '2px',
                        }}
                      >
                        {cat.tag}
                      </span>
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 600, color: menuText }}>
                          {cat.label}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: menuMuted }}>{cat.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Center: Auto-Expanding Search Bar (expands smoothly on scroll past hero!) */}
          <form
            onSubmit={handleNavSearchSubmit}
            className="sig-hide-mobile"
            aria-hidden={!showExpandedSearch}
            style={{
              flex: showExpandedSearch ? '1 1 320px' : '0 0 0px',
              maxWidth: showExpandedSearch ? '480px' : '0px',
              opacity: showExpandedSearch ? 1 : 0,
              padding: showExpandedSearch ? '8px 14px' : '8px 0px',
              borderWidth: showExpandedSearch ? '1px' : '0px',
              overflow: showExpandedSearch && navSearchFocused ? 'visible' : 'hidden',
              pointerEvents: showExpandedSearch ? 'auto' : 'none',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: isLightHeader ? '#F7F6F1' : '#15191A',
              borderStyle: 'solid',
              borderColor: navSearchFocused
                ? isLightHeader
                  ? '#171B18'
                  : 'rgba(197,255,101,0.55)'
                : isLightHeader
                ? '#E2E4DD'
                : 'rgba(255,255,255,0.12)',
              borderRadius: '999px',
              boxShadow: navSearchFocused
                ? isLightHeader
                  ? '0 0 0 3px rgba(23,27,24,0.06)'
                  : '0 0 0 3px rgba(197,255,101,0.12)'
                : 'none',
              transition:
                'max-width 0.34s cubic-bezier(0.22, 1, 0.36, 1), flex-basis 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, padding 0.28s ease',
            }}
          >
            <Search size={15} color={isLightHeader ? '#555E57' : '#9BA49C'} style={{ flexShrink: 0 }} />
            <input
              ref={navSearchInputRef}
              type="text"
              tabIndex={showExpandedSearch ? 0 : -1}
              value={navSearchQuery}
              onChange={(e) => setNavSearchQuery(e.target.value)}
              onFocus={() => setNavSearchFocused(true)}
              onBlur={() => setTimeout(() => setNavSearchFocused(false), 120)}
              placeholder="Search jobs, companies, skills, locations..."
              aria-label="Search jobs, companies, skills, locations"
              autoComplete="off"
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: isLightHeader ? '#171B18' : '#F5F5F0',
                fontSize: '0.88rem',
                width: '100%',
                minWidth: 0,
              }}
            />
            <span
              className="sig-mono"
              style={{
                fontSize: '0.68rem',
                color: isLightHeader ? '#737B75' : '#9BA49C',
                border: isLightHeader ? '1px solid #DEDFD8' : '1px solid rgba(255,255,255,0.14)',
                borderRadius: '5px',
                padding: '2px 6px',
                flexShrink: 0,
                whiteSpace: 'nowrap',
              }}
            >
              {shortcutLabel}
            </span>
            <SearchSuggestionsDropdown
              query={navSearchQuery}
              visible={showExpandedSearch && navSearchFocused}
              mode="jobs"
              theme={isLightHeader ? 'light' : 'dark'}
              onSelectSuggestion={(val) => {
                setNavSearchQuery(val);
                setNavSearchFocused(false);
                if (onOpenSearch) onOpenSearch(val);
                fetchLiveJobs({ search: val, limit: 80, page: 1 }).catch(() => {});
                router.push(`/jobs?q=${encodeURIComponent(val)}`);
              }}
              onClose={() => setNavSearchFocused(false)}
            />
          </form>

          {/* Right: Compact Quick Search + Saved Icon + Auth / Profile Menu */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {/* Compact Desktop Quick Search Button (visible at hero top; collapses when center bar expands) */}
            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              className="sig-hide-mobile"
              aria-label={`Quick search (${shortcutLabel})`}
              style={{
                display: showExpandedSearch ? 'none' : 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '7px 10px 7px 13px',
                borderRadius: '10px',
                border: '1px solid',
                borderColor: isLightHeader ? '#E2E4DD' : 'rgba(255,255,255,0.14)',
                backgroundColor: isLightHeader ? '#F7F6F1' : '#121516',
                color: isLightHeader ? '#555E57' : '#C9D0C9',
                fontSize: '0.84rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'border-color 0.16s ease, background-color 0.16s ease',
                whiteSpace: 'nowrap',
              }}
            >
              <Search size={14} color={isLightHeader ? '#555E57' : '#9BA49C'} />
              <span>Quick search</span>
              <span
                className="sig-mono"
                style={{
                  fontSize: '0.68rem',
                  color: isLightHeader ? '#69726B' : '#9BA49C',
                  backgroundColor: isLightHeader ? '#FFFFFF' : 'rgba(255,255,255,0.06)',
                  border: isLightHeader ? '1px solid #DEDFD8' : '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '5px',
                  padding: '2px 6px',
                  lineHeight: 1.2,
                }}
              >
                {shortcutLabel}
              </span>
            </button>

            {/* Mobile Quick Search Icon Button */}
            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              className="sig-mobile-only"
              aria-label="Quick search"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                border: '1px solid',
                borderColor: isLightHeader ? '#E2E4DD' : 'rgba(255,255,255,0.14)',
                backgroundColor: isLightHeader ? '#F7F6F1' : '#121516',
                color: isLightHeader ? '#171B18' : '#F5F5F0',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <Search size={16} />
            </button>

            {/* Subtle Divider on Desktop */}
            <span
              className="sig-hide-mobile"
              aria-hidden="true"
              style={{
                width: '1px',
                height: '20px',
                backgroundColor: isLightHeader ? '#E5E7E1' : 'rgba(255,255,255,0.12)',
                margin: '0 2px',
              }}
            />

            {/* Saved Jobs Icon */}
            <Link
              href="/saved-jobs"
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  openAuthModal('login');
                }
              }}
              aria-label="Saved Jobs"
              title="Saved Jobs"
              style={{
                position: 'relative',
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                border: '1px solid',
                borderColor: isSavedActive
                  ? isLightHeader
                    ? '#171B18'
                    : '#C5FF65'
                  : isLightHeader
                  ? '#E5E7E1'
                  : 'rgba(255,255,255,0.12)',
                backgroundColor: isSavedActive
                  ? isLightHeader
                    ? '#E2FC55'
                    : 'rgba(197,255,101,0.16)'
                  : isLightHeader
                  ? '#FAFAF7'
                  : '#121516',
                color: isSavedActive && !isLightHeader ? '#C5FF65' : isLightHeader ? '#171B18' : '#F5F5F0',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transition: 'all 0.15s ease',
              }}
            >
              <Bookmark size={16} fill={isSavedActive ? 'currentColor' : 'none'} />
              {savedJobIds.length > 0 && (
                <span
                  className="sig-mono"
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    minWidth: '17px',
                    height: '17px',
                    padding: '0 4px',
                    borderRadius: '999px',
                    backgroundColor: '#C5FF65',
                    color: '#171B18',
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: isLightHeader ? '2px solid #FFFFFF' : '2px solid #0B0D0E',
                  }}
                >
                  {savedJobIds.length}
                </span>
              )}
            </Link>

            {!user && (
              <div className="sig-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => (onLogin ? onLogin() : openAuthModal('login'))}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'transparent',
                    color: isLightHeader ? '#171B18' : '#F5F5F0',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartForFree ? onStartForFree() : onRegister ? onRegister() : openAuthModal('signup')
                  }
                  className="sig-btn-primary"
                  style={{ padding: '8px 16px', fontSize: '0.86rem', borderRadius: '10px', whiteSpace: 'nowrap' }}
                >
                  Join
                </button>
              </div>
            )}

            {/* Profile Avatar Button (Click → /profile directly; Hover → quick menu) */}
            <div
              ref={userMenuRef}
              onMouseEnter={handleUserMenuEnter}
              onMouseLeave={handleUserMenuLeave}
              style={{ position: 'relative' }}
            >
              <Link
                href="/profile"
                onClick={(e) => {
                  setUserMenuOpen(false);
                  if (!user) {
                    e.preventDefault();
                    openAuthModal('login');
                  }
                }}
                aria-label="Open Profile Portal"
                title={user ? 'Profile Portal' : 'Sign in to open Profile Portal'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2px',
                  borderRadius: '50%',
                  border: '1.5px solid',
                  borderColor: userMenuOpen
                    ? '#C5FF65'
                    : isLightHeader
                    ? '#E2E4DD'
                    : 'rgba(255,255,255,0.22)',
                  backgroundColor: isLightHeader ? '#FAFAF7' : '#15191A',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                  width: '40px',
                  height: '40px',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={avatarUrl}
                  alt="Profile avatar"
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </Link>

              {userMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    right: 0,
                    width: '272px',
                    backgroundColor: menuBg,
                    border: `1px solid ${menuBorder}`,
                    borderRadius: '20px',
                    boxShadow: isLightHeader
                      ? '0 20px 50px rgba(23,27,24,0.14)'
                      : '0 24px 60px rgba(0,0,0,0.65)',
                    padding: '10px',
                    zIndex: 1150,
                    animation: 'fadeInMenu 0.14s ease',
                  }}
                >
                  {/* Profile Avatar Header + Change Avatar */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '8px 8px 12px',
                      borderBottom: `1px solid ${menuBorder}`,
                      marginBottom: '6px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        if (!user) {
                          openAuthModal('login');
                          return;
                        }
                        setAvatarModalOpen(true);
                      }}
                      title="Change avatar (Boy / Girl)"
                      style={{
                        position: 'relative',
                        border: '2px solid #C5FF65',
                        borderRadius: '50%',
                        padding: 0,
                        background: 'transparent',
                        cursor: 'pointer',
                        flexShrink: 0,
                        width: '48px',
                        height: '48px',
                        overflow: 'hidden',
                      }}
                    >
                      <img
                        src={avatarUrl}
                        alt="Current avatar"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </button>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: '0.92rem',
                          fontWeight: 700,
                          color: menuText,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {user ? user.name : 'Guest Explorer'}
                      </div>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          color: menuMuted,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {user ? user.email : 'Sign in to sync your profile'}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          if (!user) {
                            openAuthModal('login');
                            return;
                          }
                          setAvatarModalOpen(true);
                        }}
                        style={{
                          marginTop: '4px',
                          padding: '2px 8px',
                          borderRadius: '999px',
                          border: 'none',
                          backgroundColor: isLightHeader ? '#EEFCD0' : 'rgba(197,255,101,0.16)',
                          color: isLightHeader ? '#365314' : '#C5FF65',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Sparkles size={10} /> Change Avatar
                      </button>
                    </div>
                  </div>

                  {/* All Platform Options */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {profileMenuLinks.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={(e) => {
                            setUserMenuOpen(false);
                            if (!user) {
                              e.preventDefault();
                              openAuthModal('login');
                            }
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 10px',
                            borderRadius: '10px',
                            fontSize: '0.86rem',
                            fontWeight: 600,
                            backgroundColor: active
                              ? isLightHeader
                                ? '#F2F1EB'
                                : 'rgba(197,255,101,0.12)'
                              : 'transparent',
                            color: active && !isLightHeader ? '#C5FF65' : menuText,
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                            <Icon size={15} color={isLightHeader ? '#555E57' : '#C5FF65'} />
                            {item.label}
                          </span>
                          {item.badge ? (
                            <span
                              className="sig-mono"
                              style={{
                                fontSize: '0.64rem',
                                fontWeight: 700,
                                padding: '1px 6px',
                                borderRadius: '999px',
                                backgroundColor: '#C5FF65',
                                color: '#171B18',
                              }}
                            >
                              {item.badge}
                            </span>
                          ) : typeof item.count === 'number' && item.count > 0 ? (
                            <span className="sig-mono" style={{ fontSize: '0.74rem', color: menuMuted }}>
                              {item.count}
                            </span>
                          ) : null}
                        </Link>
                      );
                    })}
                  </div>

                  {/* Footer Auth Action */}
                  <div
                    style={{
                      marginTop: '6px',
                      paddingTop: '6px',
                      borderTop: `1px solid ${menuBorder}`,
                    }}
                  >
                    {user ? (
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
                          borderRadius: '10px',
                          border: 'none',
                          background: 'transparent',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          color: '#DC2626',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <LogOut size={14} /> Sign out
                      </button>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', padding: '2px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            if (onLogin) onLogin();
                            else openAuthModal('login');
                          }}
                          className={isLightHeader ? 'sig-btn-secondary' : 'sig-btn-dark-secondary'}
                          style={{ padding: '7px 10px', fontSize: '0.8rem', borderRadius: '999px' }}
                        >
                          Sign in
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            if (onStartForFree) onStartForFree();
                            else if (onRegister) onRegister();
                            else openAuthModal('signup');
                          }}
                          className="sig-btn-primary"
                          style={{ padding: '7px 10px', fontSize: '0.8rem', borderRadius: '999px' }}
                        >
                          Join
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div style={{ height: '66px' }} aria-hidden="true" />

      <MobileNavigation />

      <QuickSearchModal
        isOpen={quickSearchOpen}
        onClose={() => setQuickSearchOpen(false)}
        onSubmitQuery={(q) => onOpenSearch?.(q)}
      />

      <AvatarPickerModal
        isOpen={avatarModalOpen}
        selectedUrl={avatarUrl}
        onSelect={handleSelectAvatar}
        onClose={() => setAvatarModalOpen(false)}
      />
    </>
  );
}
