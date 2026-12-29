'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { MapPin, Bookmark, Monitor, Radio } from 'lucide-react';
import type { Opportunity } from '@/lib/types';

interface OpportunityRadarProps {
  opportunities: readonly Opportunity[];
  onSelectOpportunity?: (opp: Opportunity) => void;
  totalAvailable?: number;
  locationFilter?: string;
  onLocationPreset?: (loc: string) => void;
  isJobSaved?: (id: string) => boolean;
  onToggleSave?: (e: React.MouseEvent, id: string) => void;
}

const LOCATION_PRESETS = ['All', 'Remote', 'India'] as const;

const INDIA_MATCH_RX =
  /\b(india|bengaluru|bangalore|hyderabad|pune|mumbai|delhi|noida|gurugram|gurgaon|chennai|kolkata|ahmedabad|jaipur|kochi)\b/i;

function getDotCoords(opp: Opportunity, index: number): { x: number; y: number } {
  const seedStr = `${opp.city || 'Remote'}-${opp.id}-${index}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const angle = ((hash % 360) * Math.PI) / 180;
  const radius = 16 + (hash % 27);
  return {
    x: Math.round(50 + Math.cos(angle) * radius),
    y: Math.round(50 + Math.sin(angle) * radius),
  };
}

export default function OpportunityRadar({
  opportunities,
  onSelectOpportunity,
  totalAvailable,
  locationFilter = '',
  onLocationPreset,
  isJobSaved,
  onToggleSave,
}: OpportunityRadarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activePreset, setActivePreset] = useState<string>('All');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const effectivePreset = useMemo(() => {
    const loc = locationFilter.trim().toLowerCase();
    if (loc === 'remote') return 'Remote';
    if (loc && INDIA_MATCH_RX.test(loc)) return 'India';
    return activePreset;
  }, [locationFilter, activePreset]);

  const effectiveFilter = (locationFilter || (activePreset !== 'All' ? activePreset : '')).trim().toLowerCase();

  const filteredItems = useMemo(() => {
    if (!effectiveFilter) return opportunities.slice(0, 10);
    const matches = opportunities.filter((opp) => {
      const hay = `${opp.city} ${opp.mode} ${opp.title} ${opp.org}`.toLowerCase();
      if (effectiveFilter === 'india') return INDIA_MATCH_RX.test(hay);
      if (effectiveFilter === 'remote') return opp.mode === 'Remote' || hay.includes('remote');
      return hay.includes(effectiveFilter);
    });
    return (matches.length > 0 ? matches : []).slice(0, 10);
  }, [opportunities, effectiveFilter]);

  // If filter yields no matches inside the current batch, fall back cleanly without inventing data
  const displayItems = filteredItems.length > 0 ? filteredItems : opportunities.slice(0, 10);

  useEffect(() => {
    setActiveIndex(0);
    setHoveredIndex(null);
  }, [effectiveFilter]);

  useEffect(() => {
    if (prefersReducedMotion || hoveredIndex !== null || displayItems.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % displayItems.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, hoveredIndex, displayItems.length]);

  const currentIdx = hoveredIndex !== null ? hoveredIndex : activeIndex;
  const activeOpp = displayItems[currentIdx] || displayItems[0];
  const isSaved = activeOpp && isJobSaved ? isJobSaved(activeOpp.id) : false;

  const handlePresetClick = (preset: string) => {
    setActivePreset(preset);
    onLocationPreset?.(preset === 'All' ? '' : preset);
  };

  const countValue = totalAvailable ?? opportunities.length;

  return (
    <div
      className="sig-radar-wrap"
      style={{
        position: 'relative',
        minWidth: 0,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '22px',
      }}
    >
      {/* Mobile-only compact header inside radar card (matches reference) */}
      <div className="sig-radar-mobile-head sig-mobile-only" style={{ width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
          <Radio size={15} color="#C5FF65" />
          <span className="sig-mono" style={{ fontSize: '0.74rem', letterSpacing: '0.09em', textTransform: 'uppercase', color: '#E2E6E2', fontWeight: 600 }}>
            Signal Radar
          </span>
        </div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: '#B6BDB6' }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#C5FF65', display: 'inline-block' }} />
          Live opportunities
        </span>
      </div>

      {/* Desktop Top Row: Segmented Filter Pills + Live Role Count */}
      <div
        className="sig-hide-mobile"
        style={{
          width: '100%',
          maxWidth: '410px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div
          role="tablist"
          aria-label="Filter radar by location"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '2px',
            padding: '3px',
            borderRadius: '999px',
            backgroundColor: '#121516',
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          {LOCATION_PRESETS.map((preset) => {
            const isSelected = effectivePreset === preset;
            return (
              <button
                key={preset}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handlePresetClick(preset)}
                style={{
                  padding: '5px 14px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: isSelected ? '#C5FF65' : 'transparent',
                  color: isSelected ? '#0B0D0E' : '#C7CEC6',
                  fontSize: '0.78rem',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.16s ease',
                }}
              >
                {preset}
              </button>
            );
          })}
        </div>

        <span
          className="sig-mono"
          style={{
            fontSize: '0.84rem',
            color: '#9BA49C',
            letterSpacing: '-0.01em',
            whiteSpace: 'nowrap',
          }}
        >
          <strong style={{ color: '#C5FF65', fontWeight: 700 }}>
            {countValue.toLocaleString()}
          </strong>{' '}
          roles
        </span>
      </div>

      {/* Refined Circular Radar */}
      <div
        className="sig-radar-circle"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '290px',
          aspectRatio: '1 / 1',
          margin: '0 auto',
          borderRadius: '50%',
          background:
            'radial-gradient(circle at center, rgba(197,255,101,0.06) 0%, rgba(11,13,14,0.92) 72%)',
          border: '1px solid rgba(197,255,101,0.18)',
        }}
        role="region"
        aria-label="Signal Radar job visualization"
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <svg
            viewBox="0 0 240 240"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            aria-hidden="true"
          >
            <circle cx="120" cy="120" r="118" fill="none" stroke="rgba(197,255,101,0.16)" strokeWidth="1" />
            <circle cx="120" cy="120" r="90" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
            <circle cx="120" cy="120" r="62" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
            <circle cx="120" cy="120" r="34" fill="none" stroke="rgba(197,255,101,0.22)" strokeWidth="1" />
            <line x1="120" y1="2" x2="120" y2="238" stroke="rgba(255,255,255,0.06)" />
            <line x1="2" y1="120" x2="238" y2="120" stroke="rgba(255,255,255,0.06)" />
          </svg>

          {!prefersReducedMotion && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                background:
                  'conic-gradient(from 0deg, rgba(197,255,101,0.22) 0deg, rgba(197,255,101,0.05) 36deg, transparent 58deg)',
                animation: 'radarSweep 8s linear infinite',
              }}
            />
          )}
        </div>

        {/* Center Node */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: '10px',
            height: '10px',
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            backgroundColor: '#C5FF65',
            boxShadow: '0 0 12px rgba(197,255,101,0.65)',
            pointerEvents: 'none',
          }}
        />

        {/* Interactive Signal Dots */}
        {displayItems.map((opp, idx) => {
          const coords = getDotCoords(opp, idx);
          const isActive = idx === currentIdx;
          return (
            <button
              key={opp.id}
              type="button"
              onMouseEnter={() => {
                setHoveredIndex(idx);
                setActiveIndex(idx);
              }}
              onMouseLeave={() => setHoveredIndex(null)}
              onFocus={() => {
                setHoveredIndex(idx);
                setActiveIndex(idx);
              }}
              onBlur={() => setHoveredIndex(null)}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Highlight ${opp.title} at ${opp.org}`}
              style={{
                position: 'absolute',
                left: `${coords.x}%`,
                top: `${coords.y}%`,
                transform: 'translate(-50%, -50%)',
                width: isActive ? '12px' : '7px',
                height: isActive ? '12px' : '7px',
                padding: 0,
                borderRadius: '50%',
                border: isActive ? '2px solid #0B0D0E' : 'none',
                backgroundColor: isActive ? '#C5FF65' : 'rgba(197,255,101,0.78)',
                boxShadow: isActive ? '0 0 10px rgba(197,255,101,0.7)' : 'none',
                animation: isActive && !prefersReducedMotion ? 'radarPulse 2.4s infinite' : 'none',
                cursor: 'pointer',
                transition: 'width 0.2s ease, height 0.2s ease, background-color 0.2s ease',
                zIndex: isActive ? 15 : 5,
              }}
            />
          );
        })}
      </div>

      {/* Selected Role Card */}
      {activeOpp && (
        <div
          className="sig-radar-card"
          style={{
            width: '100%',
            maxWidth: '410px',
            borderRadius: '14px',
            border: '1px solid rgba(255,255,255,0.12)',
            backgroundColor: '#121516',
            overflow: 'hidden',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeOpp.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={() => onSelectOpportunity?.(activeOpp)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectOpportunity?.(activeOpp);
                }
              }}
              className="sig-radar-card-inner"
              style={{
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              {/* Clean Monogram Badge (hidden on compact mobile card to match reference) */}
              <div
                className="sig-hide-mobile"
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  backgroundColor: '#FFFFFF',
                  color: '#0B0D0E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.95rem',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  flexShrink: 0,
                }}
              >
                {activeOpp.initials || activeOpp.org.slice(0, 2).toUpperCase()}
              </div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  className="sig-hide-mobile"
                  style={{
                    fontSize: '0.78rem',
                    color: '#A9B2AA',
                    fontWeight: 500,
                    marginBottom: '2px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {activeOpp.org}
                </div>
                <div
                  style={{
                    fontSize: '0.98rem',
                    fontWeight: 700,
                    color: '#F5F5F0',
                    lineHeight: 1.25,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {activeOpp.title}
                </div>
                <div
                  style={{
                    fontSize: '0.76rem',
                    color: '#9BA49C',
                    marginTop: '5px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    flexWrap: 'nowrap',
                    minWidth: 0,
                    overflow: 'hidden',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <MapPin size={12} style={{ flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {activeOpp.city}
                    </span>
                  </span>
                  <span
                    className="sig-hide-mobile"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Monitor size={12} style={{ flexShrink: 0 }} /> {activeOpp.mode}
                  </span>
                </div>
              </div>

              {/* Mobile-only crisp "View job ->" CTA */}
              <span
                className="sig-mobile-only"
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#C5FF65',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                View job →
              </span>

              {onToggleSave && (
                <button
                  type="button"
                  className="sig-hide-mobile"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(e, activeOpp.id);
                  }}
                  aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
                  title={isSaved ? 'Saved' : 'Save job'}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: isSaved ? 'rgba(197,255,101,0.16)' : 'transparent',
                    color: isSaved ? '#C5FF65' : '#9BA49C',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {effectiveFilter && filteredItems.length === 0 && (
        <div className="sig-mono" style={{ fontSize: '0.72rem', color: '#8D968E', marginTop: '-12px' }}>
          No &ldquo;{effectivePreset}&rdquo; matches in latest preview — showing top live roles.
        </div>
      )}
    </div>
  );
}
