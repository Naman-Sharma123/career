'use client';

import React, { useState, useRef, useEffect } from 'react';

export interface HeaderProps {
  onOpenJobs?: () => void;
  onOpenInternships?: () => void;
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
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [selectedSite, setSelectedSite] = useState<'Bioscience' | 'Obesity'>('Bioscience');
  const selectorRef = useRef<HTMLDivElement>(null);

  // Close site-selector dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (selectorRef.current && !selectorRef.current.contains(e.target as Node)) {
        setSelectorOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onOpenSearch) {
      onOpenSearch(searchQuery);
    } else if (onOpenJobs) {
      onOpenJobs();
    }
  };

  const navItems = [
    { label: 'Jobs', action: onOpenJobs || onOurCompany || onFeatures },
    { label: 'Internship', action: onOpenInternships || onPipeline || onSolutions },
  ];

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
          backgroundColor: 'rgba(255, 255, 255, 0.78)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '24px',
          border: '1px solid rgba(255, 255, 255, 0.65)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 30px',
          transition: 'box-shadow 0.2s ease, background-color 0.2s ease',
          userSelect: 'none',
        }}
      >
        {/* ── Left Side: Skye Bioscience Brand with Dropdown ── */}
        <div
          ref={selectorRef}
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div
            onClick={() => setSelectorOpen((prev) => !prev)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              textDecoration: 'none',
              transition: 'opacity 0.15s ease',
              opacity: selectorOpen ? 0.85 : 1,
            }}
            title="Toggle Skye Division"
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
              >
                <path d="M15,19.8h0s-4.9-.5-4.9-.5c-2.4-.3-3-1.2-3-2.3s1.2-2.5,4.2-2.5,4.4,1.3,4.6,3.2h6.5c-.4-5-4.7-7.4-11.1-7.4S.6,12.5.6,17.6s2.4,6.1,6.8,6.6l5.3.6c2.6.3,3.3,1.3,3.3,2.7s-1.1,2.6-4.2,2.6-5.2-1.7-5.4-3.9H0c.1,4.3,3.3,8.2,11.7,8.2s11-3.1,11-7.6-2.1-6.4-7.7-7.1Z" />
                <path d="M61.5.9l-3.8,9.2-3.5-9.2h-18.7v5.8h12.9l4.3,7.8h4l-2.2,6.2h-8.5l4.4,5.3h2.4c5.2,0,7.3-2.9,9.2-8.4L68.1.9h-6.7Z" />
                <path d="M92,12c0-6.4-3.3-12-12.2-12s-12.7,5.5-12.7,12.1,3.5,12.2,12.7,12.2,11.5-4,12.2-7.6h-6.7c-.7,1.7-2.3,3-5.3,3s-5.6-1.4-6-5.7h18c0-.5,0-1.1,0-1.8ZM74,9.7c.6-3.9,2.5-5.2,5.9-5.2s5.2,1.7,5.5,5.2h-11.4Z" />
                <polygon points="47.5 14.5 45.4 11.3 41 11.3 32 20.2 32 .9 25 .9 25 33.7 32 33.7 32 28.2 36.1 24.5 42.9 33.6 49.1 33.7 49.1 30.9 41 20.6 47.5 14.5" />
                <rect x="95.9" y=".9" width="7.1" height="6.9" />
              </svg>
            </div>

            {/* Bioscience text */}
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
              {selectedSite}
            </span>

            {/* Down Chevron ∨ */}
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                marginLeft: '2px',
                transform: selectorOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
              }}
            >
              <svg
                width="10"
                height="6"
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
          </div>

          {/* Site Selector Dropdown */}
          {selectorOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 12px)',
                left: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(0, 0, 0, 0.08)',
                borderRadius: '12px',
                padding: '6px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                minWidth: '150px',
                zIndex: 1010,
              }}
            >
              {(['Bioscience', 'Obesity'] as const).map((site) => (
                <div
                  key={site}
                  onClick={() => {
                    setSelectedSite(site);
                    setSelectorOpen(false);
                  }}
                  style={{
                    padding: '8px 12px',
                    fontSize: '0.92rem',
                    fontWeight: selectedSite === site ? 600 : 400,
                    color: selectedSite === site ? '#246BE1' : '#171A40',
                    backgroundColor: selectedSite === site ? 'rgba(36, 107, 225, 0.08)' : 'transparent',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {site}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Right Side: Jobs, Internship, and Search Bar ── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}
        >
          {/* Navigation Links: Jobs & Internship */}
          <nav
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
            }}
          >
            {navItems.map((item) => {
              const isHovered = hoveredNav === item.label;
              return (
                <span
                  key={item.label}
                  onClick={item.action}
                  onMouseEnter={() => setHoveredNav(item.label)}
                  onMouseLeave={() => setHoveredNav(null)}
                  style={{
                    color: isHovered ? '#171A40' : '#2D3357',
                    fontWeight: 500,
                    fontSize: '0.96rem',
                    cursor: 'pointer',
                    letterSpacing: '-0.01em',
                    padding: '4px 2px',
                    position: 'relative',
                    transition: 'color 0.15s ease',
                  }}
                >
                  {item.label}
                  {/* Underline on hover */}
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      width: isHovered ? '100%' : '0%',
                      height: '1.5px',
                      backgroundColor: '#171A40',
                      transition: 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                </span>
              );
            })}
          </nav>

          {/* ── Modern Search Bar ── */}
          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: searchFocused ? '#ffffff' : 'rgba(23, 26, 64, 0.04)',
              border: '1px solid',
              borderColor: searchFocused ? '#246BE1' : 'rgba(23, 26, 64, 0.12)',
              borderRadius: '9999px',
              padding: '5px 12px 5px 10px',
              gap: '8px',
              width: searchFocused ? '240px' : '200px',
              boxShadow: searchFocused ? '0 0 0 3px rgba(36, 107, 225, 0.15)' : 'none',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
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
              placeholder="Search..."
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

            {/* Shortcut indicator ⌘K */}
            {!searchQuery && (
              <kbd
                style={{
                  fontSize: '9px',
                  fontFamily: 'system-ui, sans-serif',
                  backgroundColor: searchFocused ? '#f1f5f9' : '#ffffff',
                  border: '1px solid rgba(23, 26, 64, 0.15)',
                  borderRadius: '4px',
                  padding: '1px 4px',
                  color: '#64748b',
                  fontWeight: 600,
                  lineHeight: 1.2,
                  flexShrink: 0,
                  boxShadow: '0 1px 0 rgba(0, 0, 0, 0.05)',
                }}
              >
                ⌘K
              </kbd>
            )}
          </form>
        </div>
      </header>
    </div>
  );
}
