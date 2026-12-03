'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Radio } from 'lucide-react';
import type { Opportunity } from '@/lib/types';
import { inr } from '@/lib/board';

interface OpportunityRadarProps {
  opportunities: readonly Opportunity[];
  onSelectOpportunity?: (opp: Opportunity) => void;
  totalAvailable?: number;
}

const BLIP_COORDS = [
  { x: 68, y: 31 },
  { x: 28, y: 39 },
  { x: 74, y: 67 },
  { x: 35, y: 74 },
  { x: 52, y: 21 },
];

export default function OpportunityRadar({
  opportunities,
  onSelectOpportunity,
  totalAvailable,
}: OpportunityRadarProps) {
  const items = opportunities.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeOpp = items[activeIndex] || items[0];

  return (
    <div
      style={{
        backgroundColor: '#111416',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '16px',
        padding: '20px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top Status Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '14px',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Radio size={14} color="#C5FF65" />
          <span
            className="sig-mono"
            style={{
              fontSize: '0.7rem',
              color: '#929A96',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Signal Radar · Available Index
          </span>
        </div>
        <span
          className="sig-mono"
          style={{
            fontSize: '0.7rem',
            color: '#C5FF65',
            backgroundColor: 'rgba(197,255,101,0.1)',
            border: '1px solid rgba(197,255,101,0.25)',
            padding: '2px 8px',
            borderRadius: '999px',
          }}
        >
          {totalAvailable ?? opportunities.length} ROLES
        </span>
      </div>

      {/* Circular Radar Canvas */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '340px',
          aspectRatio: '1 / 1',
          margin: '0 auto 18px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at center, rgba(197,255,101,0.05) 0%, #0B0D0E 72%)',
          border: '1px solid rgba(255,255,255,0.08)',
          overflow: 'hidden',
        }}
        role="region"
        aria-label="Opportunity radar visualization"
      >
        {/* Concentric Rings & Crosshairs */}
        <svg
          viewBox="0 0 200 200"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
          aria-hidden="true"
        >
          <circle cx="100" cy="100" r="82" fill="none" stroke="rgba(255,255,255,0.07)" strokeDasharray="3 3" />
          <circle cx="100" cy="100" r="56" fill="none" stroke="rgba(255,255,255,0.08)" />
          <circle cx="100" cy="100" r="30" fill="none" stroke="rgba(197,255,101,0.18)" />
          <line x1="100" y1="6" x2="100" y2="194" stroke="rgba(255,255,255,0.06)" />
          <line x1="6" y1="100" x2="194" y2="100" stroke="rgba(255,255,255,0.06)" />
        </svg>

        {/* Subtle Sweep Wedge */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, rgba(197,255,101,0.16) 0deg, rgba(197,255,101,0.02) 48deg, transparent 70deg)',
            animation: 'radarSweep 9s linear infinite',
            pointerEvents: 'none',
          }}
        />

        {/* Center Core */}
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

        {/* Interactive Signal Blips */}
        {items.map((opp, idx) => {
          const coords = BLIP_COORDS[idx % BLIP_COORDS.length];
          const isActive = idx === activeIndex;
          return (
            <button
              key={opp.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              onMouseEnter={() => setActiveIndex(idx)}
              aria-label={`Select ${opp.title} at ${opp.org}`}
              style={{
                position: 'absolute',
                left: `${coords.x}%`,
                top: `${coords.y}%`,
                transform: 'translate(-50%, -50%)',
                width: isActive ? '14px' : '10px',
                height: isActive ? '14px' : '10px',
                borderRadius: '50%',
                border: isActive ? '2px solid #0B0D0E' : '1px solid rgba(197,255,101,0.5)',
                backgroundColor: isActive ? '#C5FF65' : 'rgba(197,255,101,0.55)',
                animation: isActive ? 'radarPulse 2.2s infinite' : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                zIndex: isActive ? 3 : 2,
              }}
            />
          );
        })}

        {/* Floating Minimal Label */}
        {activeOpp && (
          <div
            className="sig-mono"
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(11,13,14,0.88)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '999px',
              padding: '3px 10px',
              fontSize: '0.68rem',
              color: '#F3F5F1',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {activeOpp.mode} · {activeOpp.city}
          </div>
        )}
      </div>

      {/* Selected Signal Readout */}
      {activeOpp && (
        <div
          style={{
            backgroundColor: '#15191A',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              className="sig-mono"
              style={{
                fontSize: '0.68rem',
                color: '#C5FF65',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '2px',
              }}
            >
              {activeOpp.org} · {inr(activeOpp.pay)}
              {activeOpp.payUnit === 'month' ? '/mo' : ''}
            </div>
            <div
              style={{
                fontSize: '0.95rem',
                fontWeight: 700,
                color: '#F3F5F1',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {activeOpp.title}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectOpportunity?.(activeOpp)}
            className="sig-btn-primary"
            style={{
              padding: '8px 12px',
              fontSize: '0.78rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              flexShrink: 0,
            }}
          >
            Inspect <ArrowUpRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
