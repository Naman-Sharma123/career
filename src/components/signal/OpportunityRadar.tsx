'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Radio, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Opportunity } from '@/lib/types';
import { inr } from '@/lib/board';

interface OpportunityRadarProps {
  opportunities: readonly Opportunity[];
  onSelectOpportunity?: (opp: Opportunity) => void;
  totalAvailable?: number;
  locationFilter?: string;
  onLocationPreset?: (loc: string) => void;
}

const LOCATION_PRESETS = ['All', 'Remote', 'United States', 'India', 'Europe'];

function getDotCoords(opp: Opportunity, index: number): { x: number; y: number } {
  const seedStr = `${opp.city || 'Remote'}-${opp.id}-${index}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const angle = ((hash % 360) * Math.PI) / 180;
  const radius = 18 + (hash % 24);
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
}: OpportunityRadarProps) {
  const [activePreset, setActivePreset] = useState<string>('All');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const effectiveLocation = (locationFilter || (activePreset !== 'All' ? activePreset : '')).trim().toLowerCase();

  const filteredItems = useMemo(() => {
    if (!effectiveLocation) return opportunities.slice(0, 10);
    const matches = opportunities.filter((opp) => {
      const hay = `${opp.city} ${opp.mode} ${opp.title} ${opp.org}`.toLowerCase();
      return hay.includes(effectiveLocation);
    });
    return (matches.length > 0 ? matches : opportunities).slice(0, 10);
  }, [opportunities, effectiveLocation]);

  useEffect(() => {
    setActiveIndex(0);
    setHoveredIndex(null);
  }, [effectiveLocation]);

  // Keep rotating automatically whenever not hovering on a signal dot
  useEffect(() => {
    if (hoveredIndex !== null || filteredItems.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [hoveredIndex, filteredItems.length]);

  const currentIdx = hoveredIndex !== null ? hoveredIndex : activeIndex;
  const activeOpp = filteredItems[currentIdx] || filteredItems[0];

  const handleStep = (dir: -1 | 1) => {
    if (filteredItems.length === 0) return;
    setActiveIndex((prev) => (prev + dir + filteredItems.length) % filteredItems.length);
  };

  const handlePresetClick = (preset: string) => {
    setActivePreset(preset);
    onLocationPreset?.(preset === 'All' ? '' : preset);
  };

  return (
    <div
      style={{
        backgroundColor: '#111416',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '16px',
        padding: '16px 18px',
        position: 'relative',
        minWidth: 0,
        width: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: '10px',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
          <Radio size={14} color="#C5FF65" />
          <span
            className="sig-mono"
            style={{
              fontSize: '0.72rem',
              color: '#B6BDB6',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            Signal Radar
          </span>
        </div>
        <span
          className="sig-mono"
          style={{
            fontSize: '0.72rem',
            color: '#C5FF65',
            backgroundColor: 'rgba(197,255,101,0.1)',
            border: '1px solid rgba(197,255,101,0.28)',
            padding: '2px 8px',
            borderRadius: '999px',
          }}
        >
          {(totalAvailable ?? opportunities.length).toLocaleString()} roles
        </span>
      </div>

      {/* Location Filter Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '12px' }}>
        {LOCATION_PRESETS.map((preset) => {
          const isSelected =
            (preset === 'All' && !effectiveLocation) ||
            effectiveLocation === preset.toLowerCase();
          return (
            <button
              key={preset}
              type="button"
              onClick={() => handlePresetClick(preset)}
              style={{
                padding: '3px 9px',
                borderRadius: '6px',
                border: '1px solid',
                borderColor: isSelected ? '#C5FF65' : 'rgba(255,255,255,0.1)',
                backgroundColor: isSelected ? 'rgba(197,255,101,0.14)' : '#15191A',
                color: isSelected ? '#C5FF65' : '#B6BDB6',
                fontSize: '0.72rem',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {preset}
            </button>
          );
        })}
      </div>

      {/* Compact Circular Radar */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '230px',
          aspectRatio: '1 / 1',
          margin: '0 auto 12px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at center, rgba(197,255,101,0.06) 0%, #0B0D0E 74%)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
        role="region"
        aria-label="Opportunity radar visualization"
      >
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', pointerEvents: 'none' }}>
          <svg viewBox="0 0 200 200" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
            <circle cx="100" cy="100" r="82" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
            <circle cx="100" cy="100" r="56" fill="none" stroke="rgba(255,255,255,0.09)" />
            <circle cx="100" cy="100" r="30" fill="none" stroke="rgba(197,255,101,0.2)" />
            <line x1="100" y1="6" x2="100" y2="194" stroke="rgba(255,255,255,0.06)" />
            <line x1="6" y1="100" x2="194" y2="100" stroke="rgba(255,255,255,0.06)" />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: 'conic-gradient(from 0deg, rgba(197,255,101,0.16) 0deg, rgba(197,255,101,0.02) 48deg, transparent 70deg)',
              animation: 'radarSweep 9s linear infinite',
            }}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: '9px',
            height: '9px',
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            backgroundColor: '#C5FF65',
            boxShadow: '0 0 12px rgba(197,255,101,0.65)',
            pointerEvents: 'none',
          }}
        />

        {filteredItems.map((opp, idx) => {
          const coords = getDotCoords(opp, idx);
          const isHovered = hoveredIndex === idx;
          const isActive = idx === currentIdx;

          return (
            <div
              key={opp.id}
              style={{
                position: 'absolute',
                left: `${coords.x}%`,
                top: `${coords.y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: isHovered ? 20 : isActive ? 10 : 5,
              }}
            >
              <button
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
                onClick={() => onSelectOpportunity?.(opp)}
                aria-label={`Open ${opp.title} at ${opp.org}`}
                style={{
                  width: isActive ? '14px' : '10px',
                  height: isActive ? '14px' : '10px',
                  borderRadius: '50%',
                  border: isActive ? '2px solid #0B0D0E' : '1px solid rgba(197,255,101,0.6)',
                  backgroundColor: isActive ? '#C5FF65' : 'rgba(197,255,101,0.65)',
                  animation: isActive ? 'radarPulse 2.2s infinite' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  display: 'block',
                }}
              />

              {isHovered && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 10px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '210px',
                    backgroundColor: '#FFFFFF',
                    color: '#171B18',
                    border: '1px solid #E5E7E1',
                    borderRadius: '10px',
                    padding: '9px 11px',
                    boxShadow: '0 12px 28px rgba(0,0,0,0.45)',
                    pointerEvents: 'none',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#555E57', marginBottom: '2px' }}>
                    {opp.org}
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#171B18', lineHeight: 1.3, marginBottom: '4px' }}>
                    {opp.title}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#555E57', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={11} /> {opp.city}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Smooth Rotating Job Card (No Scrollbar) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span className="sig-mono" style={{ fontSize: '0.72rem', color: '#737B75' }}>
          {currentIdx + 1} / {filteredItems.length}
        </span>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous job"
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.1)',
              backgroundColor: '#15191A',
              color: '#F5F5F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next job"
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.1)',
              backgroundColor: '#15191A',
              color: '#F5F5F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {activeOpp && (
        <div
          style={{
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.1)',
            backgroundColor: '#15191A',
            overflow: 'hidden',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeOpp.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={() => onSelectOpportunity?.(activeOpp)}
              style={{
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                cursor: 'pointer',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.82rem',
                    color: '#C5FF65',
                    fontWeight: 500,
                    marginBottom: '2px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {activeOpp.org} · {activeOpp.pay > 0 ? `${inr(activeOpp.pay)}/mo` : activeOpp.mode}
                </div>
                <div
                  style={{
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    color: '#F5F5F0',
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
                    color: '#B6BDB6',
                    marginTop: '2px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {activeOpp.city}
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectOpportunity?.(activeOpp);
                }}
                className="sig-btn-primary"
                style={{
                  padding: '8px 12px',
                  fontSize: '0.8rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  flexShrink: 0,
                }}
              >
                Open <ArrowUpRight size={14} />
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
