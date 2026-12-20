'use client';

import React from 'react';

interface StripedMatchBarProps {
  label: string;
  score: number;
  tone?: 'good' | 'warn';
  hint?: string;
}

export default function StripedMatchBar({
  label,
  score,
  tone,
  hint,
}: StripedMatchBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const resolvedTone = tone ?? (clamped >= 70 ? 'good' : 'warn');
  // Width of the right-aligned striped region mimics the clean reference aesthetic
  const widthPct = Math.max(24, Math.min(68, Math.round(24 + (clamped / 100) * 44)));

  return (
    <div className="pt-match-track" title={hint || `${label}: ${clamped}%`}>
      <span className="pt-match-label">{label}</span>
      <div
        className={`pt-match-fill ${resolvedTone}`}
        style={{ width: `${widthPct}%` }}
      >
        <span className="pt-match-badge sig-mono">
          <span className={`pt-match-dot ${resolvedTone}`} />
          {clamped}%
        </span>
      </div>
    </div>
  );
}
