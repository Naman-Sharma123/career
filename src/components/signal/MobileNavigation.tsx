'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Briefcase, Globe, Bookmark, User } from 'lucide-react';
import { useAuth } from '@/components/authentations';

export default function MobileNavigation() {
  const pathname = usePathname();
  const { user, openAuthModal, savedJobIds } = useAuth();

  const navItems = [
    { href: '/', label: 'Home', icon: Compass, active: pathname === '/' },
    { href: '/discover', label: 'Swipe', icon: Briefcase, active: pathname?.startsWith('/discover') },
    { href: '/resume', label: 'Resume', icon: Globe, active: pathname?.startsWith('/resume') || pathname?.startsWith('/ats') },
    { href: '/saved-jobs', label: 'Saved', icon: Bookmark, active: pathname?.startsWith('/saved-jobs'), badge: savedJobIds.length },
  ];

  return (
    <nav
      className="sig-mobile-only"
      aria-label="Mobile navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1200,
        backgroundColor: 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderTop: '1px solid #E5E7E1',
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        padding: '8px 6px calc(8px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      {navItems.map((item) => {
        const IconComp = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={(e) => {
              if (!user && item.href !== '/') {
                e.preventDefault();
                openAuthModal('login');
              }
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              padding: '4px 0',
              color: item.active ? '#171B18' : '#555E57',
              fontSize: '0.75rem',
              fontWeight: item.active ? 700 : 500,
              position: 'relative',
            }}
          >
            <span
              style={{
                padding: '3px 10px',
                borderRadius: '999px',
                backgroundColor: item.active ? '#C5FF65' : 'transparent',
                display: 'inline-flex',
              }}
            >
              <IconComp size={18} />
            </span>
            <span>{item.label}</span>
            {item.badge && item.badge > 0 ? (
              <span
                className="sig-mono"
                style={{
                  position: 'absolute',
                  top: '0px',
                  right: '16%',
                  fontSize: '0.7rem',
                  backgroundColor: '#171B18',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  padding: '0 5px',
                  borderRadius: '999px',
                }}
              >
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}

      {user ? (
        <Link
          href="/profile"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            padding: '4px 0',
            color: pathname?.startsWith('/profile') ? '#171B18' : '#555E57',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          <span
            style={{
              padding: '3px 10px',
              borderRadius: '999px',
              backgroundColor: pathname?.startsWith('/profile') ? '#C5FF65' : 'transparent',
              display: 'inline-flex',
            }}
          >
            <User size={18} />
          </span>
          <span>Profile</span>
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            padding: '4px 0',
            border: 'none',
            background: 'transparent',
            color: '#555E57',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <span style={{ padding: '3px 10px', display: 'inline-flex' }}>
            <User size={18} />
          </span>
          <span>Sign in</span>
        </button>
      )}
    </nav>
  );
}
