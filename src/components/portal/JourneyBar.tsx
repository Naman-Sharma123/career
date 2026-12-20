'use client';

import React from 'react';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';

export interface JourneyStepState {
  profile: boolean;
  resume: boolean;
  ats: boolean;
  discover: boolean;
  applied: boolean;
}

const STEPS = [
  { key: 'profile', label: 'Profile', href: '/profile', desc: 'Set skills & objective' },
  { key: 'resume', label: 'Resume', href: '/resume', desc: 'Template or LaTeX' },
  { key: 'ats', label: 'ATS Check', href: '/ats', desc: 'Score & close gaps' },
  { key: 'discover', label: 'Swipe', href: '/discover', desc: 'Flip & match jobs' },
  { key: 'applied', label: 'Apply', href: '/applications', desc: 'Track status' },
] as const;

export default function JourneyBar({
  completed,
  activeKey,
}: {
  completed: JourneyStepState;
  activeKey?: (typeof STEPS)[number]['key'];
}) {
  const doneCount = STEPS.filter((s) => completed[s.key]).length;
  const pct = Math.round((doneCount / STEPS.length) * 100);
  const nextStep = STEPS.find((s) => !completed[s.key]) || STEPS[STEPS.length - 1];

  return (
    <div
      className="pt-card pt-no-print"
      style={{
        padding: '14px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            className="sig-mono"
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: '999px',
              background: '#E2FC55',
              color: '#151714',
            }}
          >
            JOURNEY {doneCount}/{STEPS.length}
          </span>
          <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#151714' }}>
            {pct === 100 ? 'All set! Keep applying with tailored resumes.' : `Next up: ${nextStep.label} — ${nextStep.desc}`}
          </span>
        </div>

        <Link
          href={nextStep.href}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.82rem',
            fontWeight: 700,
            color: '#151714',
          }}
        >
          {pct === 100 ? 'View Tracker' : 'Continue'} <ArrowRight size={14} />
        </Link>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '8px',
        }}
      >
        {STEPS.map((step, idx) => {
          const isDone = completed[step.key];
          const isActive = activeKey === step.key;
          return (
            <Link
              key={step.key}
              href={step.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                borderRadius: '14px',
                border: '1px solid',
                borderColor: isActive ? '#151714' : isDone ? '#C5E96A' : '#E4E3DC',
                background: isActive ? '#151714' : isDone ? '#F3FDE0' : '#F7F6F1',
                color: isActive ? '#FFFFFF' : '#151714',
                transition: 'all 0.15s ease',
              }}
            >
              <span
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  flexShrink: 0,
                  background: isDone ? '#9BE15D' : isActive ? '#E2FC55' : '#E4E3DC',
                  color: '#151714',
                }}
              >
                {isDone ? <Check size={13} strokeWidth={2.5} /> : idx + 1}
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                {step.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
