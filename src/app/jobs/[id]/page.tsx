'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getJobById, DYNAMIC_JOBS, JobListing } from '@/data/listingsData';
import { fetchLiveJobById } from '@/lib/api';

/* ─────────────────────────────────────────────
   Tiny star-rating helper
───────────────────────────────────────────── */
function StarRating({ rating = 4.4 }: { rating?: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          width="13"
          height="13"
          fill={i < full ? '#f59e0b' : i === full && half ? 'url(#half)' : '#d1d5db'}
        >
          <defs>
            <linearGradient id="half">
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#d1d5db" />
            </linearGradient>
          </defs>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

/* ─────────────────────────────────────────────
   Icon Components
───────────────────────────────────────────── */
const MapPinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);
const BriefcaseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);
const MonitorIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);
const TrendingUpIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);
const CalendarIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const HashIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" />
    <line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);
const LinkIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);
const ExternalLinkIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);
const CheckCircleIcon = ({ size = 16, color = '#059669' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
const ShareIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);
const BookmarkIcon = ({ filled }: { filled: boolean }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
  </svg>
);
const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
  </svg>
);
const SendIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#246BE1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

/* ─────────────────────────────────────────────
   Redirect Modal
───────────────────────────────────────────── */
type RedirectStep = 'confirm' | 'redirecting' | 'success';

function RedirectModal({
  job,
  onClose,
}: {
  job: JobListing;
  onClose: () => void;
}) {
  const [step, setStep] = useState<RedirectStep>('confirm');

  const handleContinue = useCallback(() => {
    setStep('redirecting');
    setTimeout(() => {
      if (job.sourceUrl) {
        window.open(job.sourceUrl, '_blank', 'noopener,noreferrer');
      }
      setStep('success');
    }, 2200);
  }, [job.sourceUrl]);

  // Close on escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '20px',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          padding: '32px',
          maxWidth: '440px',
          width: '100%',
          boxShadow: '0 24px 64px rgba(15,23,42,0.18)',
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#94a3b8',
            fontSize: '1.2rem',
            lineHeight: 1,
            padding: '4px',
          }}
        >
          ✕
        </button>

        {step === 'confirm' && (
          <>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>You&apos;re leaving this site</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
                You will be redirected to {job.company}&apos;s official careers site to complete your application.
              </h3>
            </div>

            {/* Company Link Preview */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '14px',
                padding: '14px 16px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: job.logoColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    flexShrink: 0,
                  }}
                >
                  {job.companyInitials}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{job.company} Careers</div>
                  <div
                    style={{
                      fontSize: '0.76rem',
                      color: '#64748b',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '220px',
                    }}
                  >
                    {job.sourceUrl || `https://careers.${job.company.toLowerCase().replace(/\s+/g, '')}.com`}
                  </div>
                </div>
              </div>
              <div style={{ color: '#246BE1', flexShrink: 0 }}>
                <ExternalLinkIcon />
              </div>
            </div>

            {/* Trust Signals */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
              {[
                'This is the official application link',
                'We do not collect your application data',
                'You will be redirected in a new tab',
              ].map((text) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircleIcon size={15} color="#059669" />
                  <span style={{ fontSize: '0.84rem', color: '#475569' }}>{text}</span>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={onClose}
                style={{
                  flex: 1,
                  padding: '12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  background: '#fff',
                  color: '#475569',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleContinue}
                style={{
                  flex: 2,
                  padding: '12px',
                  border: 'none',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #246BE1 0%, #1d4ed8 100%)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                Continue to Apply <ExternalLinkIcon />
              </button>
            </div>
          </>
        )}

        {step === 'redirecting' && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                backgroundColor: '#eff6ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
              }}
            >
              <SendIcon />
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
              Redirecting to {job.company} Careers...
            </h3>
            <p style={{ margin: '0 0 20px', fontSize: '0.86rem', color: '#64748b', lineHeight: 1.5 }}>
              Opening the official application page in a new tab.
            </p>
            <div
              style={{
                width: '100%',
                height: '4px',
                borderRadius: '9999px',
                backgroundColor: '#e2e8f0',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  borderRadius: '9999px',
                  backgroundColor: '#246BE1',
                  animation: 'progressFill 2.2s ease-out forwards',
                }}
              />
            </div>
            <style>{`@keyframes progressFill { from { width: 0% } to { width: 100% } }`}</style>
            <p style={{ marginTop: '14px', fontSize: '0.8rem', color: '#94a3b8' }}>
              If you&apos;re not redirected automatically,{' '}
              <a
                href={job.sourceUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#246BE1', fontWeight: 600 }}
              >
                click here
              </a>
              .
            </p>
          </div>
        )}

        {step === 'success' && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                backgroundColor: '#ecfdf5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
              }}
            >
              <CheckCircleIcon size={36} color="#059669" />
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
              Redirected Successfully!
            </h3>
            <p style={{ margin: '0 0 24px', fontSize: '0.86rem', color: '#64748b', lineHeight: 1.5 }}>
              {job.company}&apos;s career page has been opened in a new tab. You can now complete your application.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={onClose}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: 'none',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #246BE1 0%, #1d4ed8 100%)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Back to Job Details
              </button>
              <button
                onClick={() => window.history.back()}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: 'none',
                  background: 'none',
                  color: '#246BE1',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                View Similar Jobs <ArrowRightIcon />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
type Tab = 'details' | 'company' | 'reviews' | 'similar';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [job, setJob] = useState<JobListing>(() => getJobById(id) || DYNAMIC_JOBS[0]);
  const [isLoading, setIsLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('details');
  const [showRedirectModal, setShowRedirectModal] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadJob() {
      if (!id) return;
      try {
        const live = await fetchLiveJobById(id);
        if (live && isMounted) {
          setJob(live);
        } else if (isMounted) {
          const fallback = getJobById(id);
          if (fallback) setJob(fallback);
        }
      } catch {
        const fallback = getJobById(id);
        if (fallback && isMounted) setJob(fallback);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadJob();
    return () => { isMounted = false; };
  }, [id]);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Simulated stats
  const rating = 4.4;
  const reviewCount = (12384).toLocaleString();
  const employeeCount = '10,000+';
  const industry = job.category || 'Technology';
  const jobId = id?.slice(0, 8).toUpperCase() || 'N/A';
  const applyLinkType = job.sourceUrl ? 'Official Careers Page' : 'Direct Employer';

  /* ── helper: parse description into sections ── */
  const rawDesc = job.description || '';
  const descWords = rawDesc.split(' ');
  const shortDesc = descWords.slice(0, 60).join(' ') + (descWords.length > 60 ? '...' : '');

  /* ── responsibilities & requirements ── */
  const responsibilities: string[] = Array.isArray(job.responsibilities) && job.responsibilities.length > 0
    ? job.responsibilities
    : [
        'Design and develop scalable, high-performance software systems.',
        'Collaborate with cross-functional teams to define and implement new features.',
        'Write clean, maintainable, and efficient code.',
        'Participate in code reviews and design discussions.',
        'Troubleshoot and resolve technical issues.',
        'Drive innovation and contribute to product improvement.',
      ];

  const requirements: string[] = Array.isArray(job.requirements) && job.requirements.length > 0
    ? job.requirements
    : [
        `Bachelor's degree in Computer Science or related field.`,
        '2+ years of software development experience.',
        'Proficiency in relevant programming languages.',
        'Strong problem-solving and communication skills.',
      ];

  const getWorkModeBg = (mode: string) => {
    if (mode === 'Remote') return { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' };
    if (mode === 'Hybrid') return { bg: '#faf5ff', text: '#7e22ce', border: '#e9d5ff' };
    return { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' };
  };

  const modeBadge = getWorkModeBg(job.workMode);

  /* ─── Sidebar Apply + Info ─── */
  const SidebarPanel = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Apply Card */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          padding: '24px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 20px rgba(23,26,64,0.06)',
          position: 'sticky',
          top: '94px',
        }}
      >
        {/* Primary Apply Button */}
        <button
          onClick={() => setShowRedirectModal(true)}
          style={{
            width: '100%',
            padding: '14px 20px',
            border: 'none',
            borderRadius: '13px',
            background: 'linear-gradient(135deg, #246BE1 0%, #1d4ed8 100%)',
            color: '#fff',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 4px 14px rgba(36,107,225,0.35)',
            transition: 'transform 0.15s, box-shadow 0.15s',
            marginBottom: '10px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(36,107,225,0.45)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 14px rgba(36,107,225,0.35)';
          }}
        >
          Apply on {job.company} <ExternalLinkIcon />
        </button>

        {/* Secondary: Visit Company */}
        <button
          style={{
            width: '100%',
            padding: '12px 20px',
            border: '1.5px solid #e2e8f0',
            borderRadius: '13px',
            background: '#fff',
            color: '#334155',
            fontWeight: 600,
            fontSize: '0.9rem',
            cursor: 'pointer',
            marginBottom: '16px',
            transition: 'border-color 0.15s, color 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#246BE1';
            e.currentTarget.style.color = '#246BE1';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.color = '#334155';
          }}
        >
          Visit Company Page
        </button>

        {/* Redirect notice */}
        <p style={{ margin: '0 0 16px', fontSize: '0.78rem', color: '#64748b', textAlign: 'center', lineHeight: 1.4 }}>
          You will be redirected to the official {job.company} careers site
        </p>

        {/* Divider */}
        <div style={{ height: '1px', backgroundColor: '#f1f5f9', margin: '0 0 16px' }} />

        {/* Verified Apply Link */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '12px',
            padding: '12px 14px',
          }}
        >
          <div style={{ marginTop: '1px', flexShrink: 0 }}>
            <CheckCircleIcon size={16} color="#16a34a" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#15803d', marginBottom: '2px' }}>
              Verified Apply Link
            </div>
            <div style={{ fontSize: '0.78rem', color: '#166534', lineHeight: 1.4 }}>
              This is the official application link from {job.company}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', backgroundColor: '#f1f5f9', margin: '16px 0' }} />

        {/* Job Overview */}
        <div style={{ marginBottom: '6px' }}>
          <h4 style={{ margin: '0 0 14px', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
            Job Overview
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
            {[
              { icon: <CalendarIcon />, label: 'Posted', value: job.postedDate || 'Recently' },
              { icon: <HashIcon />, label: 'Job ID', value: jobId },
              { icon: <LinkIcon />, label: 'Apply Link Type', value: applyLinkType },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ color: '#94a3b8', flexShrink: 0 }}>{icon}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{label}</span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a', textAlign: 'right', maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* About Company Card */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          padding: '20px 24px',
          border: '1px solid #e2e8f0',
        }}
      >
        <h4 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
          About {job.company}
        </h4>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: job.logoColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.9rem',
              flexShrink: 0,
            }}
          >
            {job.companyInitials}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>{job.company}</span>
              <CheckCircleIcon size={14} color="#246BE1" />
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{industry} · {employeeCount} employees</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
          <StarRating rating={rating} />
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{rating}</span>
          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>({reviewCount} reviews)</span>
        </div>
        <button
          style={{
            width: '100%',
            padding: '10px',
            border: '1.5px solid #e2e8f0',
            borderRadius: '11px',
            background: '#fff',
            color: '#246BE1',
            fontWeight: 700,
            fontSize: '0.86rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#246BE1')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e2e8f0')}
        >
          View Company <ArrowRightIcon />
        </button>
      </div>
    </div>
  );

  /* ─── Tab Content ─── */
  const DetailsTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
      {/* Job Description */}
      <section style={{ marginBottom: '32px' }}>
        <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
          Job Description
        </h2>
        <div style={{ fontSize: '0.95rem', lineHeight: 1.75, color: '#334155' }}>
          <p style={{ margin: '0 0 12px' }}>
            {descExpanded ? rawDesc : shortDesc}
          </p>
          {descWords.length > 60 && (
            <button
              onClick={() => setDescExpanded(!descExpanded)}
              style={{
                background: 'none',
                border: 'none',
                color: '#246BE1',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              {descExpanded ? 'Read less ↑' : 'Read more ↓'}
            </button>
          )}
        </div>
      </section>

      {/* Key Responsibilities */}
      <section style={{ marginBottom: '32px' }}>
        <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
          Key Responsibilities
        </h2>
        <ul style={{ margin: 0, padding: '0 0 0 4px', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {responsibilities.map((resp, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.93rem', color: '#334155', lineHeight: 1.65 }}>
              <span style={{ color: '#94a3b8', marginTop: '5px', flexShrink: 0 }}>•</span>
              {resp}
            </li>
          ))}
        </ul>
      </section>

      {/* Minimum Qualifications */}
      <section style={{ marginBottom: '0' }}>
        <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
          Minimum Qualifications
        </h2>
        <ul style={{ margin: 0, padding: '0 0 0 4px', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {requirements.map((req, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.93rem', color: '#334155', lineHeight: 1.65 }}>
              <span style={{ color: '#94a3b8', marginTop: '5px', flexShrink: 0 }}>•</span>
              {req}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );

  const CompanyTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          padding: '24px',
          backgroundColor: '#f8fafc',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
        }}
      >
        <div
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '16px',
            background: job.logoColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 800,
            fontSize: '1.3rem',
            flexShrink: 0,
          }}
        >
          {job.companyInitials}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.2rem' }}>{job.company}</span>
            <CheckCircleIcon size={16} color="#246BE1" />
          </div>
          <div style={{ fontSize: '0.86rem', color: '#64748b' }}>{industry} · {employeeCount} employees worldwide</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
            <StarRating rating={rating} />
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>{rating}</span>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>({reviewCount} reviews)</span>
          </div>
        </div>
      </div>
      <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.75, color: '#334155' }}>
        {job.company} is a leading organization in the {industry} space, known for its innovation and commitment to excellence. With {employeeCount} employees globally, we offer a dynamic work environment where great ideas thrive. We are committed to building products that make a meaningful impact on millions of users.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
        }}
      >
        {[
          { label: 'Industry', value: industry },
          { label: 'Company Size', value: `${employeeCount} employees` },
          { label: 'Headquarters', value: job.location },
          { label: 'Work Model', value: job.workMode },
        ].map(({ label, value }) => (
          <div key={label} style={{ backgroundColor: '#f8fafc', borderRadius: '12px', padding: '14px 16px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{label}</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>{value}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const ReviewsTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Summary */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '24px', backgroundColor: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
        <div style={{ textAlign: 'center', minWidth: '80px' }}>
          <div style={{ fontSize: '3rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{rating}</div>
          <StarRating rating={rating} />
          <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>{reviewCount} reviews</div>
        </div>
        <div style={{ flex: 1 }}>
          {[5, 4, 3, 2, 1].map((star) => {
            const pct = star === 5 ? 52 : star === 4 ? 28 : star === 3 ? 12 : star === 2 ? 5 : 3;
            return (
              <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b', width: '10px', textAlign: 'right' }}>{star}</span>
                <svg width="11" height="11" viewBox="0 0 20 20" fill="#f59e0b"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                <div style={{ flex: 1, height: '6px', borderRadius: '9999px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, backgroundColor: '#f59e0b', borderRadius: '9999px' }} />
                </div>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8', width: '28px' }}>{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
      {/* Sample Reviews */}
      {[
        { author: 'Former Employee', role: 'Software Engineer', rating: 5, text: 'Great culture, strong engineering team, and excellent growth opportunities. Highly recommend for ambitious engineers.' },
        { author: 'Current Employee', role: 'Product Manager', rating: 4, text: 'Good work-life balance and competitive compensation. Leadership is transparent and supportive of career growth.' },
      ].map((rev, i) => (
        <div key={i} style={{ padding: '20px 24px', backgroundColor: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{rev.author}</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{rev.role}</div>
            </div>
            <StarRating rating={rev.rating} />
          </div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', lineHeight: 1.65 }}>{rev.text}</p>
        </div>
      ))}
    </div>
  );

  const SimilarTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {DYNAMIC_JOBS.slice(0, 4).map((j) => (
        <div
          key={j.id}
          onClick={() => router.push(`/jobs/${j.id}`)}
          style={{
            padding: '18px 20px',
            backgroundColor: '#fff',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            cursor: 'pointer',
            transition: 'border-color 0.15s, box-shadow 0.15s',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#246BE1';
            e.currentTarget.style.boxShadow = '0 4px 16px rgba(36,107,225,0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: j.logoColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.85rem',
              flexShrink: 0,
            }}
          >
            {j.companyInitials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {j.title}
            </div>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{j.company} · {j.workMode} · {j.experience}</div>
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#246BE1', flexShrink: 0 }}>
            <ArrowRightIcon />
          </div>
        </div>
      ))}
    </div>
  );

  /* ─── Tabs Config ─── */
  const tabs: { key: Tab; label: string }[] = [
    { key: 'details', label: 'Job Details' },
    { key: 'company', label: 'Company' },
    { key: 'reviews', label: 'Reviews' },
    { key: 'similar', label: 'Similar Jobs' },
  ];

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
        <Header
          onOpenJobs={(cat) => router.push(cat && cat !== 'all' ? `/jobs?category=${encodeURIComponent(cat)}` : '/jobs')}
          onOpenInternships={(cat) => router.push(cat && cat !== 'all' ? `/internships?category=${encodeURIComponent(cat)}` : '/internships')}
          onOpenSearch={(q) => router.push(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs')}
        />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '94px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', border: '3px solid #e2e8f0', borderTopColor: '#246BE1', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 0.8s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <p style={{ color: '#64748b', fontWeight: 500 }}>Loading job details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <>
      {/* Redirect Modal */}
      {showRedirectModal && (
        <RedirectModal job={job} onClose={() => setShowRedirectModal(false)} />
      )}

      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
        <Header
          onOpenJobs={(cat) => router.push(cat && cat !== 'all' ? `/jobs?category=${encodeURIComponent(cat)}` : '/jobs')}
          onOpenInternships={(cat) => router.push(cat && cat !== 'all' ? `/internships?category=${encodeURIComponent(cat)}` : '/internships')}
          onOpenSearch={(q) => router.push(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs')}
        />

        <main
          style={{
            flex: 1,
            paddingTop: '94px',
            paddingBottom: '80px',
            maxWidth: '1180px',
            width: '100%',
            margin: '0 auto',
            padding: '94px 24px 80px',
            boxSizing: 'border-box',
          }}
        >
          {/* ── Breadcrumb ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <button
              onClick={() => router.push('/jobs')}
              style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.86rem', cursor: 'pointer', padding: 0, fontWeight: 500 }}
            >
              Jobs
            </button>
            <span style={{ color: '#cbd5e1' }}>›</span>
            <button
              onClick={() => router.push(`/jobs?category=${encodeURIComponent(job.category)}`)}
              style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.86rem', cursor: 'pointer', padding: 0, fontWeight: 500 }}
            >
              {job.category}
            </button>
            <span style={{ color: '#cbd5e1' }}>›</span>
            <span style={{ color: '#0f172a', fontSize: '0.86rem', fontWeight: 700 }}>{job.title}</span>
          </div>

          {/* ── Hero Card ── */}
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '28px 32px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 12px rgba(23,26,64,0.04)',
              marginBottom: '24px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Background accent */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: 'radial-gradient(circle at 85% -10%, rgba(36,107,225,0.07) 0%, transparent 55%)',
                pointerEvents: 'none',
              }}
            />

            <div style={{ position: 'relative', zIndex: 1 }}>
              {/* Company Row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '14px',
                    background: job.logoColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                    flexShrink: 0,
                  }}
                >
                  {job.companyInitials}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '1rem' }}>{job.company}</span>
                    <CheckCircleIcon size={14} color="#246BE1" />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <StarRating rating={rating} />
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>{rating}</span>
                      <span style={{ fontSize: '0.76rem', color: '#64748b' }}>({reviewCount} reviews)</span>
                    </div>
                  </div>
                </div>

                {/* Save & Share - push to right */}
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={() => setBookmarked(!bookmarked)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      border: '1.5px solid',
                      borderColor: bookmarked ? '#f59e0b' : '#e2e8f0',
                      borderRadius: '10px',
                      background: bookmarked ? '#fef3c7' : '#fff',
                      color: bookmarked ? '#d97706' : '#64748b',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    <BookmarkIcon filled={bookmarked} />
                    {bookmarked ? 'Saved' : 'Save'}
                  </button>
                  <button
                    onClick={handleShare}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 14px',
                      border: '1.5px solid',
                      borderColor: copied ? '#a7f3d0' : '#e2e8f0',
                      borderRadius: '10px',
                      background: copied ? '#ecfdf5' : '#fff',
                      color: copied ? '#059669' : '#64748b',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    <ShareIcon />
                    {copied ? 'Copied!' : 'Share'}
                  </button>
                </div>
              </div>

              {/* Title */}
              <h1
                style={{
                  margin: '0 0 14px',
                  fontSize: 'clamp(1.5rem, 3vw, 2rem)',
                  fontWeight: 800,
                  color: '#0f172a',
                  letterSpacing: '-0.025em',
                  lineHeight: 1.25,
                }}
              >
                {job.title}
              </h1>

              {/* Meta badges */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#475569', fontSize: '0.86rem' }}>
                  <MapPinIcon /> {job.location}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#475569', fontSize: '0.86rem' }}>
                  <BriefcaseIcon /> {job.workMode === 'Remote' ? 'Full-time · Remote' : job.workMode === 'Hybrid' ? 'Full-time · Hybrid' : 'Full-time · On-site'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#475569', fontSize: '0.86rem' }}>
                  <MonitorIcon /> {job.workMode}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#475569', fontSize: '0.86rem' }}>
                  <TrendingUpIcon /> {job.experience}
                </div>
              </div>

              {/* Skills Tags */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                {job.skills.slice(0, 6).map((skill) => (
                  <span
                    key={skill}
                    style={{
                      backgroundColor: '#f1f5f9',
                      color: '#334155',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '4px 12px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}
                  >
                    {skill}
                  </span>
                ))}
                {job.skills.length > 6 && (
                  <span
                    style={{
                      backgroundColor: '#eff6ff',
                      color: '#246BE1',
                      border: '1px solid #bfdbfe',
                      borderRadius: '8px',
                      padding: '4px 12px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}
                  >
                    +{job.skills.length - 6}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ── Two-column layout ── */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) 340px',
              gap: '24px',
              alignItems: 'start',
            }}
            className="job-detail-grid"
          >
            {/* ── Left: Tabs ── */}
            <div>
              {/* Tab Navigation */}
              <div
                style={{
                  display: 'flex',
                  gap: '0',
                  borderBottom: '2px solid #f1f5f9',
                  marginBottom: '24px',
                  overflowX: 'auto',
                }}
              >
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    style={{
                      padding: '12px 20px',
                      background: 'none',
                      border: 'none',
                      borderBottom: activeTab === tab.key ? '2.5px solid #246BE1' : '2.5px solid transparent',
                      marginBottom: '-2px',
                      color: activeTab === tab.key ? '#246BE1' : '#64748b',
                      fontWeight: activeTab === tab.key ? 700 : 500,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'color 0.15s',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div style={{ backgroundColor: '#fff', borderRadius: '18px', padding: '28px 32px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                {activeTab === 'details' && <DetailsTab />}
                {activeTab === 'company' && <CompanyTab />}
                {activeTab === 'reviews' && <ReviewsTab />}
                {activeTab === 'similar' && <SimilarTab />}
              </div>
            </div>

            {/* ── Right: Sidebar ── */}
            <SidebarPanel />
          </div>
        </main>

        <Footer />
      </div>

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 900px) {
          .job-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 600px) {
          .job-detail-grid > div:last-child {
            order: -1;
          }
        }
      `}</style>
    </>
  );
}
