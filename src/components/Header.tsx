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
import {
  AVATAR_EVENT_NAME,
  DEFAULT_AVATAR_URL,
  getStoredAvatarUrl,
  setStoredAvatarUrl,
} from '@/lib/avatars';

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
  const [jobsOpen, setJobsOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(DEFAULT_AVATAR_URL);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const jobsRef = useRef<HTMLDivElement>(null);
  const jobsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isLightHeader = scrolled || pathname !== '/';

  useEffect(() => {
    setAvatarUrl(getStoredAvatarUrl());
    const onAvatarChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setAvatarUrl(detail);
    };
    window.addEventListener(AVATAR_EVENT_NAME, onAvatarChange);
    return () => window.removeEventListener(AVATAR_EVENT_NAME, onAvatarChange);
  }, []);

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

  const handleJobsEnter = () => {
    if (jobsTimeoutRef.current) clearTimeout(jobsTimeoutRef.current);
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
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onOpenSearch) onOpenSearch(searchQuery);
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

  const profileMenuLinks = [
    { href: '/journey', label: 'Career Journey', icon: Compass },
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

          {/* Center: Bigger, Spacious Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="sig-hide-mobile"
            style={{
              flex: '1 1 360px',
              maxWidth: '480px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: isLightHeader ? '#F7F6F1' : '#15191A',
              border: '1px solid',
              borderColor: searchFocused
                ? isLightHeader
                  ? '#171B18'
                  : 'rgba(197,255,101,0.55)'
                : isLightHeader
                ? '#E2E4DD'
                : 'rgba(255,255,255,0.12)',
              borderRadius: '999px',
              padding: '9px 14px',
              transition: 'border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.2s ease',
              boxShadow: searchFocused
                ? isLightHeader
                  ? '0 0 0 3px rgba(23,27,24,0.06)'
                  : '0 0 0 3px rgba(197,255,101,0.12)'
                : 'none',
            }}
          >
            <Search size={16} color={isLightHeader ? '#555E57' : '#9AA39A'} style={{ flexShrink: 0 }} />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search jobs, companies, skills, locations..."
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: isLightHeader ? '#171B18' : '#F5F5F0',
                fontSize: '0.9rem',
                width: '100%',
              }}
            />
            <span
              className="sig-mono"
              style={{
                fontSize: '0.72rem',
                color: isLightHeader ? '#737B75' : '#9AA39A',
                border: isLightHeader ? '1px solid #DEDFD8' : '1px solid rgba(255,255,255,0.14)',
                borderRadius: '6px',
                padding: '1px 6px',
                flexShrink: 0,
              }}
            >
              ⌘K
            </span>
          </form>

          {/* Right: Saved Icon (no text) + Auth Buttons + Profile Avatar Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <Link
              href="/saved-jobs"
              aria-label="Saved Jobs"
              title="Saved Jobs"
              style={{
                position: 'relative',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '1px solid',
                borderColor: isSavedActive
                  ? isLightHeader
                    ? '#171B18'
                    : '#C5FF65'
                  : isLightHeader
                  ? '#E5E7E1'
                  : 'rgba(255,255,255,0.14)',
                backgroundColor: isSavedActive
                  ? isLightHeader
                    ? '#E2FC55'
                    : 'rgba(197,255,101,0.16)'
                  : isLightHeader
                  ? '#FAFAF7'
                  : '#15191A',
                color: isSavedActive && !isLightHeader ? '#C5FF65' : isLightHeader ? '#171B18' : '#F5F5F0',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transition: 'all 0.15s ease',
              }}
            >
              <Bookmark size={17} fill={isSavedActive ? 'currentColor' : 'none'} />
              {savedJobIds.length > 0 && (
                <span
                  className="sig-mono"
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    minWidth: '18px',
                    height: '18px',
                    padding: '0 4px',
                    borderRadius: '999px',
                    backgroundColor: '#C5FF65',
                    color: '#171B18',
                    fontSize: '0.68rem',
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
                  className={isLightHeader ? 'sig-btn-secondary' : 'sig-btn-dark-secondary'}
                  style={{ padding: '8px 14px', fontSize: '0.86rem', borderRadius: '999px', whiteSpace: 'nowrap' }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartForFree ? onStartForFree() : onRegister ? onRegister() : openAuthModal('signup')
                  }
                  className="sig-btn-primary"
                  style={{ padding: '8px 16px', fontSize: '0.86rem', borderRadius: '999px', whiteSpace: 'nowrap' }}
                >
                  Join
                </button>
              </div>
            )}

            {/* Profile Avatar Button + Full Workspace Dropdown (Always visible!) */}
            <div ref={userMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                aria-label="Open profile menu"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '3px 8px 3px 3px',
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: userMenuOpen
                    ? '#C5FF65'
                    : isLightHeader
                    ? '#E2E4DD'
                    : 'rgba(255,255,255,0.18)',
                  backgroundColor: isLightHeader ? '#FAFAF7' : '#15191A',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
              >
                <img
                  src={avatarUrl}
                  alt="Profile avatar"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                <ChevronDown size={14} color={isLightHeader ? '#555E57' : '#C7CEC6'} />
              </button>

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
                          onClick={() => setUserMenuOpen(false)}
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
                          ) : (
                            <ArrowUpRight size={13} style={{ opacity: 0.45 }} />
                          )}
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

      <AvatarPickerModal
        isOpen={avatarModalOpen}
        selectedUrl={avatarUrl}
        onSelect={handleSelectAvatar}
        onClose={() => setAvatarModalOpen(false)}
      />
    </>
  );
}
