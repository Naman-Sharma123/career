'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { InternshipListing } from '@/data/listingsData';
import { useAuth } from '@/components/authentations';

interface InternshipCardProps {
  internship: InternshipListing;
  onSelect?: (internship: InternshipListing) => void;
}

export default function InternshipCard({ internship, onSelect }: InternshipCardProps) {
  const router = useRouter();
  const { user, isJobSaved, toggleSaveJob, openAuthModal } = useAuth();
  const bookmarked = isJobSaved(internship.id);
  const [isHovered, setIsHovered] = useState(false);

  const handleNavigate = () => {
    if (onSelect) {
      onSelect(internship);
    } else {
      router.push(`/internships/${internship.id}`);
    }
  };

  const getWorkModeBadgeColor = (mode: string) => {
    switch (mode) {
      case 'Remote':
        return { bg: '#ecfdf5', text: '#059669', border: '#a7f3d0' };
      case 'Hybrid':
        return { bg: '#f5f3ff', text: '#7c3aed', border: '#ddd6fe' };
      default:
        return { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe' };
    }
  };

  const modeBadge = getWorkModeBadgeColor(internship.workMode);

  return (
    <div
      onClick={handleNavigate}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        padding: '24px 26px',
        border: '1px solid',
        borderColor: isHovered ? 'rgba(16, 185, 129, 0.4)' : 'rgba(226, 232, 240, 0.85)',
        boxShadow: isHovered
          ? '0 16px 36px -8px rgba(16, 185, 129, 0.14), 0 4px 12px rgba(15, 23, 42, 0.04)'
          : '0 2px 8px rgba(15, 23, 42, 0.03)',
        transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
        transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top Accent Gradient Bar on Hover */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, #059669, #10b981)',
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.2s ease',
        }}
      />

      {/* Main Content Section */}
      <div>
        {/* Company Header Row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Company Avatar */}
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '13px',
                background: internship.logoColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '1rem',
                letterSpacing: '-0.02em',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
              }}
            >
              {internship.companyInitials}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 650, color: '#334155' }}>
                  {internship.company}
                </span>

                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    backgroundColor: '#e0f2fe',
                    color: '#0284c7',
                    border: '1px solid #bae6fd',
                    padding: '2px 7px',
                    borderRadius: '6px',
                    letterSpacing: '0.02em',
                  }}
                >
                  {internship.cohort}
                </span>
              </div>

              {/* Internship Title */}
              <h3
                style={{
                  margin: '4px 0 0',
                  fontSize: '1.16rem',
                  fontWeight: 750,
                  color: isHovered ? '#059669' : '#0f172a',
                  letterSpacing: '-0.025em',
                  transition: 'color 0.15s ease',
                  lineHeight: 1.32,
                }}
              >
                {internship.title}
              </h3>
            </div>
          </div>

          {/* Bookmark Button */}
          <button
            onClick={async (e) => {
              e.stopPropagation();
              if (!user) {
                openAuthModal('login');
                return;
              }
              await toggleSaveJob(internship.id);
            }}
            title={bookmarked ? 'Remove bookmark' : 'Bookmark internship'}
            style={{
              background: bookmarked ? 'rgba(254, 243, 199, 0.8)' : '#f8fafc',
              border: '1px solid',
              borderColor: bookmarked ? '#fde68a' : '#e2e8f0',
              borderRadius: '10px',
              width: '34px',
              height: '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: bookmarked ? '#d97706' : '#94a3b8',
              transition: 'all 0.15s ease',
              flexShrink: 0,
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill={bookmarked ? '#f59e0b' : 'none'}
              stroke={bookmarked ? '#d97706' : '#94a3b8'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </button>
        </div>

        {/* Badges: Work Mode, Duration, Eligibility */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '15px 0 11px' }}>
          <span
            style={{
              backgroundColor: modeBadge.bg,
              color: modeBadge.text,
              border: `1px solid ${modeBadge.border}`,
              padding: '3px 10px',
              borderRadius: '8px',
              fontSize: '0.76rem',
              fontWeight: 650,
            }}
          >
            {internship.workMode}
          </span>

          <span
            style={{
              backgroundColor: '#fffbeb',
              color: '#b45309',
              border: '1px solid #fef3c7',
              padding: '3px 10px',
              borderRadius: '8px',
              fontSize: '0.76rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {internship.duration}
          </span>

          <span
            style={{
              backgroundColor: '#f8fafc',
              color: '#475569',
              border: '1px solid #e2e8f0',
              padding: '3px 10px',
              borderRadius: '8px',
              fontSize: '0.76rem',
              fontWeight: 550,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
            {internship.eligibility}
          </span>
        </div>

        {/* Description Snippet */}
        <p
          style={{
            margin: '0 0 14px',
            fontSize: '0.88rem',
            lineHeight: 1.55,
            color: '#64748b',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {internship.description}
        </p>

        {/* Tech Stack Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
          {internship.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              style={{
                backgroundColor: '#f8fafc',
                color: '#334155',
                border: '1px solid #e2e8f0',
                padding: '3px 9px',
                borderRadius: '6px',
                fontSize: '0.74rem',
                fontWeight: 550,
              }}
            >
              {skill}
            </span>
          ))}
          {internship.skills.length > 4 && (
            <span
              style={{
                fontSize: '0.72rem',
                color: '#64748b',
                alignSelf: 'center',
                backgroundColor: '#f1f5f9',
                padding: '2px 7px',
                borderRadius: '6px',
                fontWeight: 600,
              }}
            >
              +{internship.skills.length - 4}
            </span>
          )}
        </div>
      </div>

      {/* Card Footer: Monthly Stipend + Apply CTA */}
      <div
        style={{
          paddingTop: '15px',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div>
          <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Monthly Stipend
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#059669', letterSpacing: '-0.02em', marginTop: '1px' }}>
            {internship.stipend}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#64748b', fontWeight: 550 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>{internship.applicants} applied</span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNavigate();
            }}
            style={{
              backgroundColor: isHovered ? '#059669' : '#0f172a',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 16px',
              fontSize: '0.84rem',
              fontWeight: 650,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: isHovered ? '0 6px 16px rgba(5, 150, 105, 0.3)' : '0 1px 3px rgba(15, 23, 42, 0.1)',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <span>Apply Now</span>
            <span
              style={{
                transform: isHovered ? 'translateX(3px)' : 'translateX(0)',
                transition: 'transform 0.2s ease',
                display: 'inline-block',
              }}
            >
              →
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
