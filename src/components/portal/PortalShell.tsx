'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  FileText,
  ScanSearch,
  Flame,
  Send,
  User,
  Compass,
  Bookmark,
  ArrowLeft,
  Sparkles,
  LogIn,
} from 'lucide-react';
import { useAuth } from '@/components/authentations';
import { AVATAR_EVENT_NAME, DEFAULT_AVATAR_URL, getStoredAvatarUrl } from '@/lib/avatars';
import './portal.css';

const PRIMARY_NAV = [
  { href: '/journey', label: 'Career Journey', icon: Compass },
  { href: '/profile', label: 'Careers Portal', icon: User },
  { href: '/resume', label: 'Resume Studio', icon: FileText },
  { href: '/ats', label: 'ATS Checker', icon: ScanSearch },
  { href: '/discover', label: 'Quick Swipe', icon: Flame, badge: 'NEW' },
  { href: '/applications', label: 'Applications', icon: Send },
];

const SECONDARY_NAV = [
  { href: '/jobs', label: 'Job Openings', icon: Briefcase },
  { href: '/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
  { href: '/', label: 'Back to Home', icon: ArrowLeft },
];

const MOBILE_NAV = [
  { href: '/journey', label: 'Journey', icon: Compass },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/resume', label: 'Resume', icon: FileText },
  { href: '/discover', label: 'Swipe', icon: Flame },
  { href: '/applications', label: 'Apps', icon: Send },
];

export default function PortalShell({
  children,
  pageTitle,
  pageSubtitle,
  headerActions,
}: {
  children: React.ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
  headerActions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, openAuthModal } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState(DEFAULT_AVATAR_URL);

  useEffect(() => {
    setAvatarUrl(getStoredAvatarUrl());
    const onAvatarChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setAvatarUrl(detail);
    };
    window.addEventListener(AVATAR_EVENT_NAME, onAvatarChange);
    return () => window.removeEventListener(AVATAR_EVENT_NAME, onAvatarChange);
  }, []);

  return (
    <div className="pt-shell">
      {/* Desktop Left Sidebar (Reference Image 1) */}
      <aside className="pt-sidebar pt-no-print">
        <div>
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 12px',
              textDecoration: 'none',
              color: '#151714',
            }}
          >
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: '#151714',
                color: '#E2FC55',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
              }}
            >
              <Sparkles size={16} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', lineHeight: 1.1 }}>Skye Careers</div>
              <div className="sig-mono" style={{ fontSize: '0.68rem', color: '#7F847C' }}>
                CANDIDATE OS
              </div>
            </div>
          </Link>

          <nav className="pt-nav-list" aria-label="Portal Navigation">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`pt-nav-item ${active ? 'active' : ''}`}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className="sig-mono"
                      style={{
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '999px',
                        background: active ? '#E2FC55' : '#151714',
                        color: active ? '#151714' : '#E2FC55',
                      }}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div
            style={{
              height: '1px',
              background: 'rgba(21,23,20,0.08)',
              margin: '16px 12px',
            }}
          />

          <nav className="pt-nav-list" aria-label="Explore Navigation" style={{ marginTop: 0 }}>
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="pt-nav-item">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Account Pill */}
        <div
          style={{
            padding: '10px',
            borderRadius: '18px',
            background: '#FFFFFF',
            border: '1px solid #E4E3DC',
          }}
        >
          {user ? (
            <Link
              href="/profile"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: '#151714',
              }}
            >
              <img
                src={avatarUrl}
                alt="Profile avatar"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #E2FC55',
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user.name || 'Candidate'}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#65A30D', fontWeight: 600 }}>
                  ● Cloud synced
                </div>
              </div>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="pt-btn-dark"
              style={{ width: '100%', padding: '9px 12px', fontSize: '0.82rem' }}
            >
              <LogIn size={14} /> Sign in to sync
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="pt-main">
        {/* Mobile Top Bar */}
        <div className="pt-mobile-topbar pt-no-print">
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
            <span
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: '#151714',
                color: '#E2FC55',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={14} />
            </span>
            Skye Careers
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link
              href="/ats"
              style={{
                padding: '6px 10px',
                borderRadius: '999px',
                background: '#F2F1EB',
                fontSize: '0.76rem',
                fontWeight: 700,
              }}
            >
              ATS
            </Link>
            {!user ? (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="pt-btn-dark"
                style={{ padding: '6px 12px', fontSize: '0.76rem' }}
              >
                Sign in
              </button>
            ) : (
              <img
                src={avatarUrl}
                alt="Profile avatar"
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #E2FC55',
                }}
              />
            )}
          </div>
        </div>

        {(pageTitle || headerActions) && (
          <div
            className="pt-no-print"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              padding: '4px 4px 2px',
            }}
          >
            <div>
              {pageTitle && (
                <h1
                  style={{
                    fontSize: 'clamp(1.45rem, 2.5vw, 1.9rem)',
                    fontWeight: 700,
                    letterSpacing: '-0.025em',
                    color: '#151714',
                    lineHeight: 1.15,
                  }}
                >
                  {pageTitle}
                </h1>
              )}
              {pageSubtitle && (
                <p style={{ fontSize: '0.9rem', color: '#525750', marginTop: '3px' }}>
                  {pageSubtitle}
                </p>
              )}
            </div>
            {headerActions && <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>{headerActions}</div>}
          </div>
        )}

        {children}
      </div>

      {/* Mobile Bottom Pill Navigation */}
      <nav className="pt-mobile-bottomnav pt-no-print" aria-label="Mobile Portal Navigation">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href} className={active ? 'active' : ''}>
              <Icon size={17} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
