'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, ArrowRight } from 'lucide-react';
import type { JobListing } from '@/data/listingsData';
import { useAuth } from '@/components/authentations';

interface JobCardProps {
  job: JobListing;
  onSelect?: (job: JobListing) => void;
}

export default function JobCard({ job, onSelect }: JobCardProps) {
  const router = useRouter();
  const { user, isJobSaved, toggleSaveJob, openAuthModal } = useAuth();
  const bookmarked = isJobSaved(job.id);
  const [hovered, setHovered] = useState(false);

  const handleNavigate = () => {
    if (onSelect) {
      onSelect(job);
    } else {
      router.push(`/jobs/${job.id}`);
    }
  };

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      openAuthModal('login');
      return;
    }
    await toggleSaveJob(job.id);
  };

  const isRemote = job.workMode === 'Remote';

  return (
    <article
      onClick={handleNavigate}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="sig-card-light"
      style={{
        position: 'relative',
        padding: '22px 24px',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '18px',
        borderColor: hovered ? '#171B18' : '#E5E7E1',
      }}
    >
      <div>
        {/* Top line: Company + Date + Bookmark */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <span
              className="sig-mono"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                backgroundColor: '#F5F4EF',
                border: '1px solid #E5E7E1',
                color: '#171B18',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.75rem',
                flexShrink: 0,
              }}
            >
              {job.companyInitials}
            </span>
            <span
              style={{
                fontSize: '0.88rem',
                fontWeight: 600,
                color: '#171B18',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {job.company}
            </span>
            <span style={{ color: '#737B75', fontSize: '0.8rem' }}>·</span>
            <span className="sig-mono" style={{ fontSize: '0.78rem', color: '#555E57', flexShrink: 0 }}>
              {job.postedDate}
            </span>
          </div>

          <button
            type="button"
            onClick={handleBookmark}
            aria-label={bookmarked ? 'Remove from saved' : 'Save job'}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid',
              borderColor: bookmarked ? '#171B18' : '#E5E7E1',
              backgroundColor: bookmarked ? '#C5FF65' : '#FAFAF7',
              color: '#171B18',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Bookmark size={14} fill={bookmarked ? '#171B18' : 'none'} />
          </button>
        </div>

        {/* Role Title (18-20px) */}
        <h3
          className="sig-display"
          style={{
            fontSize: '1.18rem',
            fontWeight: 600,
            letterSpacing: '-0.015em',
            color: '#171B18',
            lineHeight: 1.35,
            marginBottom: '8px',
          }}
        >
          {job.title}
        </h3>

        {/* Readable Metadata Line (13-14px) */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.86rem',
            color: '#555E57',
            marginBottom: '12px',
            fontWeight: 500,
          }}
        >
          <span
            style={{
              backgroundColor: isRemote ? '#C5FF65' : '#F5F4EF',
              color: '#171B18',
              padding: '1px 8px',
              borderRadius: '6px',
              fontSize: '0.78rem',
              fontWeight: 600,
            }}
          >
            {job.workMode}
          </span>
          <span>{job.location}</span>
          <span style={{ color: '#737B75' }}>·</span>
          <span>{job.experience}</span>
        </div>

        {/* Inline Skills (>=12px) */}
        {job.skills?.length > 0 && (
          <div
            style={{
              fontSize: '0.8rem',
              color: '#555E57',
              lineHeight: 1.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {job.skills.slice(0, 4).join('  ·  ')}
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          paddingTop: '14px',
          borderTop: '1px solid #EAECE7',
        }}
      >
        <span className="sig-mono" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#171B18' }}>
          {job.salary}
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: '#171B18',
          }}
        >
          View details <ArrowRight size={14} />
        </span>
      </div>
    </article>
  );
}
