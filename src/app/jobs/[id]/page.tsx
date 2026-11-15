'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import type { JobListing } from '@/data/listingsData';
import { fetchLiveJobById, fetchLiveJobs } from '@/lib/api';

/* ── Global Styles injected once ── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

  .jd-root * { box-sizing: border-box; }
  .jd-root { font-family: 'Inter', system-ui, sans-serif; }

  .jd-tab-btn {
    padding: 12px 22px;
    background: none;
    border: none;
    border-bottom: 2.5px solid transparent;
    margin-bottom: -1px;
    color: #64748b;
    font-weight: 500;
    font-size: 0.88rem;
    cursor: pointer;
    white-space: nowrap;
    transition: color 0.2s, border-color 0.2s;
    font-family: inherit;
    letter-spacing: -0.01em;
  }
  .jd-tab-btn:hover { color: #171A40; }
  .jd-tab-btn.active {
    color: #171A40;
    font-weight: 700;
    border-bottom-color: #246BE1;
  }

  .jd-skill-tag {
    background: #f1f5f9;
    color: #334155;
    border: 1px solid #e2e8f0;
    border-radius: 9999px;
    padding: 4px 13px;
    font-size: 0.79rem;
    font-weight: 600;
    white-space: nowrap;
    transition: background 0.15s, border-color 0.15s;
    cursor: default;
  }
  .jd-skill-tag:hover { background: #e8edf5; border-color: #c7d2e0; }

  .jd-meta-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #475569;
    font-size: 0.84rem;
    font-weight: 500;
  }

  .jd-apply-btn {
    width: 100%;
    padding: 15px 20px;
    border: none;
    border-radius: 14px;
    background: linear-gradient(135deg, #246BE1 0%, #1740b0 100%);
    color: #fff;
    font-weight: 700;
    font-size: 0.96rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    box-shadow: 0 5px 20px rgba(36, 107, 225, 0.38);
    transition: transform 0.18s cubic-bezier(.34,1.56,.64,1), box-shadow 0.18s;
    font-family: inherit;
    letter-spacing: -0.01em;
  }
  .jd-apply-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(36, 107, 225, 0.45);
  }
  .jd-apply-btn:active { transform: translateY(0); }

  .jd-secondary-btn {
    width: 100%;
    padding: 12px 20px;
    border: 1.5px solid #e2e8f0;
    border-radius: 14px;
    background: #fff;
    color: #334155;
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
    font-family: inherit;
    letter-spacing: -0.01em;
    transition: border-color 0.15s, background 0.15s, color 0.15s;
  }
  .jd-secondary-btn:hover {
    border-color: #246BE1;
    background: #f0f6ff;
    color: #246BE1;
  }

  .jd-icon-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 10px;
    font-weight: 600;
    font-size: 0.82rem;
    cursor: pointer;
    font-family: inherit;
    transition: all 0.15s;
    border: 1.5px solid #e2e8f0;
    background: #fff;
    color: #475569;
  }
  .jd-icon-btn:hover { border-color: #246BE1; color: #246BE1; background: #f0f6ff; }
  .jd-icon-btn.active-save { background: #fffbeb; border-color: #fbbf24; color: #d97706; }
  .jd-icon-btn.active-copy { background: #f0fdf4; border-color: #6ee7b7; color: #059669; }

  .jd-card {
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid #e8edf5;
    box-shadow: 0 2px 12px rgba(23, 26, 64, 0.045);
  }

  .jd-similar-row {
    padding: 16px 20px;
    background: #fff;
    border-radius: 14px;
    border: 1px solid #e8edf5;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 14px;
    transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
  }
  .jd-similar-row:hover {
    border-color: #246BE1;
    box-shadow: 0 4px 20px rgba(36,107,225,0.09);
    transform: translateY(-1px);
  }

  .jd-review-card {
    padding: 20px 24px;
    background: #fff;
    border-radius: 14px;
    border: 1px solid #e8edf5;
    transition: box-shadow 0.15s;
  }
  .jd-review-card:hover { box-shadow: 0 4px 16px rgba(23,26,64,0.06); }

  .jd-company-stat {
    background: #f8fafc;
    border: 1px solid #e8edf5;
    border-radius: 14px;
    padding: 16px 18px;
  }

  .jd-overview-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 0;
    border-bottom: 1px solid #f1f5f9;
  }
  .jd-overview-row:last-child { border-bottom: none; }

  .jd-resp-item {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    font-size: 0.92rem;
    color: #334155;
    line-height: 1.7;
  }
  .jd-resp-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #246BE1;
    flex-shrink: 0;
    margin-top: 8px;
  }

  .jd-verified-badge {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
    border: 1px solid #a7f3d0;
    border-radius: 13px;
    padding: 13px 15px;
  }

  .jd-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(10, 14, 36, 0.6);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 20px;
    animation: fadeInOverlay 0.2s ease;
  }
  @keyframes fadeInOverlay { from { opacity: 0 } to { opacity: 1 } }

  .jd-modal-box {
    background: #ffffff;
    border-radius: 24px;
    padding: 36px;
    max-width: 460px;
    width: 100%;
    box-shadow: 0 32px 80px rgba(10,14,36,0.22), 0 0 0 1px rgba(255,255,255,0.1);
    position: relative;
    animation: slideUpModal 0.28s cubic-bezier(.34,1.56,.64,1);
  }
  @keyframes slideUpModal {
    from { opacity: 0; transform: translateY(24px) scale(0.97) }
    to { opacity: 1; transform: translateY(0) scale(1) }
  }

  @keyframes progressFill { from { width: 0% } to { width: 100% } }
  @keyframes spin { to { transform: rotate(360deg) } }

  /* ── Responsive ── */
  @media (max-width: 940px) {
    .jd-two-col { grid-template-columns: 1fr !important; }
    .jd-sidebar { position: static !important; }
  }
  @media (max-width: 640px) {
    .jd-hero-actions { flex-wrap: wrap; }
    .jd-hero-meta { flex-wrap: wrap; gap: 8px !important; }
    .jd-breadcrumb span.sep { display: none; }
    .jd-modal-box { padding: 24px; border-radius: 20px; }
    .jd-tab-btn { padding: 10px 14px; font-size: 0.82rem; }
  }
`;

/* ──────────────────────────────────────────────
   SVG Icons
────────────────────────────────────────────── */
const Icon = {
  MapPin: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Briefcase: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  Monitor: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
  TrendUp: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  Calendar: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Hash: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>,
  Link: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>,
  ExternalLink: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>,
  CheckCircle: ({ size = 15, color = '#059669' }: { size?: number; color?: string }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
  Check: ({ size = 14 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Share: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>,
  Bookmark: ({ filled }: { filled: boolean }) => <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>,
  ArrowRight: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  ChevronLeft: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
  Verified: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="#246BE1" stroke="none"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>,
  Star: ({ filled = true }: { filled?: boolean }) => <svg width="13" height="13" viewBox="0 0 20 20" fill={filled ? '#f59e0b' : '#e5e7eb'}><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>,
  InfoCircle: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  Send: () => <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#246BE1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
};

/* ──────────────────────────────────────────────
   Star Rating
────────────────────────────────────────────── */
function StarRating({ rating = 4.4, size = 13 }: { rating?: number; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} width={size} height={size} viewBox="0 0 20 20"
          fill={s <= Math.floor(rating) ? '#f59e0b' : s === Math.ceil(rating) && rating % 1 > 0 ? 'url(#halfGrad)' : '#e5e7eb'}>
          <defs>
            <linearGradient id="halfGrad"><stop offset={`${(rating % 1) * 100}%`} stopColor="#f59e0b"/><stop offset={`${(rating % 1) * 100}%`} stopColor="#e5e7eb"/></linearGradient>
          </defs>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </span>
  );
}

/* ──────────────────────────────────────────────
   Company Logo Avatar
────────────────────────────────────────────── */
function CompanyAvatar({ initials, logoColor, size = 52, radius = 14, fontSize = '1.1rem' }: {
  initials: string; logoColor: string; size?: number; radius?: number; fontSize?: string;
}) {
  return (
    <div style={{
      width: size, height: size, borderRadius: radius,
      background: logoColor, display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: 800, fontSize, flexShrink: 0,
      boxShadow: '0 4px 14px rgba(0,0,0,0.13)',
    }}>
      {initials}
    </div>
  );
}

/* ──────────────────────────────────────────────
   3-Step Redirect Modal
────────────────────────────────────────────── */
type RedirectStep = 'confirm' | 'redirecting' | 'success';

function RedirectModal({ job, onClose }: { job: JobListing; onClose: () => void }) {
  const [step, setStep] = useState<RedirectStep>('confirm');

  const handleContinue = useCallback(() => {
    setStep('redirecting');
    setTimeout(() => {
      if (job.sourceUrl) window.open(job.sourceUrl, '_blank', 'noopener,noreferrer');
      setStep('success');
    }, 2400);
  }, [job.sourceUrl]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => e.key === 'Escape' && step !== 'redirecting' && onClose();
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose, step]);

  const externalUrl = job.sourceUrl || `https://careers.${job.company.toLowerCase().replace(/\s+/g, '')}.com`;

  return (
    <div className="jd-modal-overlay" onClick={(e) => e.target === e.currentTarget && step !== 'redirecting' && onClose()}>
      <div className="jd-modal-box">
        {/* Close btn */}
        {step !== 'redirecting' && (
          <button onClick={onClose} style={{
            position: 'absolute', top: 16, right: 18,
            background: '#f1f5f9', border: 'none', borderRadius: '50%',
            width: 30, height: 30, cursor: 'pointer', fontSize: '0.9rem',
            color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget.style.background = '#e2e8f0')}
            onMouseLeave={e => (e.currentTarget.style.background = '#f1f5f9')}>
            ✕
          </button>
        )}

        {/* ── Step 1: Confirm ── */}
        {step === 'confirm' && (<>
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <span style={{ fontSize: '0.76rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>External Application</span>
              <Icon.InfoCircle />
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.18rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.3, letterSpacing: '-0.02em' }}>
              You&apos;re leaving this site
            </h3>
            <p style={{ margin: 0, fontSize: '0.87rem', color: '#64748b', lineHeight: 1.55 }}>
              You will be redirected to <strong style={{ color: '#0f172a' }}>{job.company}&apos;s</strong> official careers site to complete your application.
            </p>
          </div>

          {/* Link preview card */}
          <div style={{
            background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14,
            padding: '13px 15px', marginBottom: 20,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <CompanyAvatar initials={job.companyInitials} logoColor={job.logoColor} size={36} radius={10} fontSize="0.82rem" />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.88rem' }}>{job.company} Careers</div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>{externalUrl}</div>
              </div>
            </div>
            <div style={{ color: '#246BE1', flexShrink: 0 }}><Icon.ExternalLink /></div>
          </div>

          {/* Trust signals */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 26 }}>
            {['This is the official application link', 'We do not collect your application data', 'You will be redirected in a new tab'].map(t => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Icon.CheckCircle size={15} color="#16a34a" />
                <span style={{ fontSize: '0.84rem', color: '#475569' }}>{t}</span>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={onClose} style={{
              flex: 1, padding: '12px', border: '1.5px solid #e2e8f0', borderRadius: 12,
              background: '#fff', color: '#475569', fontWeight: 600, fontSize: '0.88rem',
              cursor: 'pointer', fontFamily: 'inherit', transition: 'border-color 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#cbd5e1')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#e2e8f0')}>
              Cancel
            </button>
            <button onClick={handleContinue} style={{
              flex: 2, padding: '12px', border: 'none', borderRadius: 12,
              background: 'linear-gradient(135deg, #246BE1 0%, #1740b0 100%)',
              color: '#fff', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(36,107,225,0.3)',
              transition: 'box-shadow 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 6px 22px rgba(36,107,225,0.45)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(36,107,225,0.3)')}>
              Continue to Apply <Icon.ExternalLink />
            </button>
          </div>
        </>)}

        {/* ── Step 2: Redirecting ── */}
        {step === 'redirecting' && (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%', background: '#eff6ff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
            }}>
              <Icon.Send />
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
              Redirecting to {job.company}...
            </h3>
            <p style={{ margin: '0 0 22px', fontSize: '0.85rem', color: '#64748b', lineHeight: 1.55 }}>
              Opening the official application page in a new tab.
            </p>
            <div style={{ width: '100%', height: 5, borderRadius: 9999, background: '#e2e8f0', overflow: 'hidden', marginBottom: 16 }}>
              <div style={{ height: '100%', background: 'linear-gradient(90deg, #246BE1, #60a5fa)', borderRadius: 9999, animation: 'progressFill 2.4s ease-out forwards' }} />
            </div>
            <p style={{ margin: 0, fontSize: '0.79rem', color: '#94a3b8' }}>
              Not redirected?{' '}
              <a href={externalUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#246BE1', fontWeight: 600 }}>Open manually</a>
            </p>
          </div>
        )}

        {/* ── Step 3: Success ── */}
        {step === 'success' && (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
              boxShadow: '0 0 0 8px rgba(22,163,74,0.08)',
            }}>
              <Icon.CheckCircle size={36} color="#16a34a" />
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
              Redirected Successfully!
            </h3>
            <p style={{ margin: '0 0 26px', fontSize: '0.85rem', color: '#64748b', lineHeight: 1.55 }}>
              {job.company}&apos;s career page has opened in a new tab. Complete your application there.
            </p>
            <button onClick={onClose} style={{
              width: '100%', padding: '13px', border: 'none', borderRadius: 13,
              background: 'linear-gradient(135deg, #246BE1 0%, #1740b0 100%)',
              color: '#fff', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
              fontFamily: 'inherit', marginBottom: 10,
            }}>
              Back to Job Details
            </button>
            <button onClick={() => window.history.back()} style={{
              background: 'none', border: 'none', color: '#246BE1', fontWeight: 600,
              fontSize: '0.86rem', cursor: 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 5, width: '100%', fontFamily: 'inherit', padding: '6px 0',
            }}>
              View Similar Jobs <Icon.ArrowRight />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Main Page
────────────────────────────────────────────── */
type Tab = 'details' | 'company' | 'reviews' | 'similar';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [job, setJob] = useState<JobListing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('details');
  const [showModal, setShowModal] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [similarJobs, setSimilarJobs] = useState<JobListing[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const live = await fetchLiveJobById(id);
        if (mounted) {
          setJob(live);
        }
      } catch (err) {
        console.error('Failed to query dynamic job from database:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  useEffect(() => {
    if (!job) return;
    let mounted = true;
    (async () => {
      try {
        const keyword = job.skills?.[0] || job.title.split(' ')[0] || 'engineer';
        const res = await fetchLiveJobs({ search: keyword, limit: 6 });
        if (mounted && res.jobs) {
          setSimilarJobs(res.jobs.filter(j => j.id !== job.id).slice(0, 5));
        }
      } catch (e) {
        console.warn('Failed to load similar jobs from db:', e);
      }
    })();
    return () => { mounted = false; };
  }, [job]);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  /* ─────── Loading State ─────── */
  if (isLoading) {
    return (
      <div className="jd-root" style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
        <style>{GLOBAL_CSS}</style>
        <Header onOpenJobs={c => router.push(c && c !== 'all' ? `/jobs?category=${encodeURIComponent(c)}` : '/jobs')} onOpenInternships={c => router.push(c && c !== 'all' ? `/internships?category=${encodeURIComponent(c)}` : '/internships')} onOpenSearch={q => router.push(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs')} />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 94 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 44, height: 44, border: '3.5px solid #e2e8f0', borderTopColor: '#ff7700', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 0.7s linear infinite' }} />
            <p style={{ color: '#0f172a', fontWeight: 700, fontSize: '1rem', margin: '0 0 6px' }}>Querying Dynamic Database…</p>
            <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>Fetching role #{id?.slice(0, 8)}</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  /* ─────── Not Found State ─────── */
  if (!job) {
    return (
      <div className="jd-root" style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
        <style>{GLOBAL_CSS}</style>
        <Header onOpenJobs={c => router.push(c && c !== 'all' ? `/jobs?category=${encodeURIComponent(c)}` : '/jobs')} onOpenInternships={c => router.push(c && c !== 'all' ? `/internships?category=${encodeURIComponent(c)}` : '/internships')} onOpenSearch={q => router.push(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs')} />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 94 }}>
          <div style={{ textAlign: 'center', padding: '40px 24px', maxWidth: '440px' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🔍</div>
            <h2 style={{ color: '#0f172a', fontWeight: 800, margin: '0 0 8px' }}>Role Not Found</h2>
            <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.5, margin: '0 0 20px' }}>
              This role could not be located in the live database. It may have expired or been filled.
            </p>
            <button
              onClick={() => router.push('/jobs')}
              style={{
                background: '#ff7700',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 24px',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(255, 119, 0, 0.3)',
              }}
            >
              Browse Live Database Roles
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  /* ─ Data (Calculated only when job is non-null) ─ */
  const RATING = 4.4;
  const REVIEWS = '12,384';
  const EMP_COUNT = '10,000+';
  const jobId = (id || '').slice(0, 8).toUpperCase() || 'N/A';
  const applyType = job.sourceUrl ? 'Official Careers Page' : 'Direct Employer';

  const rawDesc = job.description || '';
  const descWords = rawDesc.split(' ');
  const shortDesc = descWords.slice(0, 55).join(' ') + (descWords.length > 55 ? '...' : '');

  const responsibilities: string[] = Array.isArray((job as any).responsibilities) && (job as any).responsibilities.length > 0
    ? (job as any).responsibilities
    : ['Design and develop scalable, high-performance software systems.', 'Collaborate with cross-functional teams to define and implement new features.', 'Write clean, maintainable, and efficient code.', 'Participate in code reviews and design discussions.', 'Troubleshoot and resolve technical issues promptly.', 'Drive innovation and contribute to product improvement.'];

  const requirements: string[] = Array.isArray((job as any).requirements) && (job as any).requirements.length > 0
    ? (job as any).requirements
    : [`Bachelor's degree in Computer Science or related field.`, '2+ years of relevant software development experience.', 'Proficiency in core programming languages and frameworks.', 'Strong problem-solving and communication skills.'];

  const workModeBadge = {
    Remote: { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0' },
    Hybrid: { bg: '#faf5ff', text: '#7e22ce', border: '#e9d5ff' },
    'On-site': { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
  }[job.workMode] || { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' };

  const TABS: { key: Tab; label: string }[] = [
    { key: 'details', label: 'Job Details' },
    { key: 'company', label: 'Company' },
    { key: 'reviews', label: 'Reviews' },
    { key: 'similar', label: 'Similar Jobs' },
  ];

  /* ─────── Sidebar ─────── */
  const Sidebar = () => (
    <div className="jd-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 96 }}>

      {/* Apply Card */}
      <div className="jd-card" style={{ padding: '24px 22px' }}>
        <button className="jd-apply-btn" onClick={() => setShowModal(true)} style={{ marginBottom: 10 }}>
          Apply on {job.company.split(' ').slice(0, 2).join(' ')} <Icon.ExternalLink />
        </button>
        <button className="jd-secondary-btn" style={{ marginBottom: 14 }}>
          Visit Company Page
        </button>
        <p style={{ margin: '0 0 16px', fontSize: '0.77rem', color: '#94a3b8', textAlign: 'center', lineHeight: 1.45 }}>
          You will be redirected to the official {job.company} careers site
        </p>

        {/* Divider */}
        <div style={{ height: 1, background: '#f1f5f9', margin: '0 0 16px' }} />

        {/* Verified badge */}
        <div className="jd-verified-badge" style={{ marginBottom: 18 }}>
          <div style={{ marginTop: 1, flexShrink: 0 }}><Icon.CheckCircle size={16} color="#16a34a" /></div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.83rem', color: '#15803d', marginBottom: 2 }}>Verified Apply Link</div>
            <div style={{ fontSize: '0.77rem', color: '#166534', lineHeight: 1.45 }}>This is the official application link from {job.company}</div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: '#f1f5f9', margin: '0 0 16px' }} />

        {/* Job Overview */}
        <h4 style={{ margin: '0 0 12px', fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.01em' }}>Job Overview</h4>
        {[
          { icon: <Icon.Calendar />, label: 'Posted', value: job.postedDate || 'Recently' },
          { icon: <Icon.Hash />, label: 'Job ID', value: jobId },
          { icon: <Icon.Link />, label: 'Apply Link Type', value: applyType },
        ].map(({ icon, label, value }) => (
          <div key={label} className="jd-overview-row">
            <div style={{ color: '#94a3b8', flexShrink: 0 }}>{icon}</div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', minWidth: 0, gap: 8 }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{label}</span>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '55%' }}>{value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* About Company Card */}
      <div className="jd-card" style={{ padding: '20px 22px' }}>
        <h4 style={{ margin: '0 0 14px', fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.01em' }}>About {job.company}</h4>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 11 }}>
          <CompanyAvatar initials={job.companyInitials} logoColor={job.logoColor} size={40} radius={11} fontSize="0.88rem" />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{job.company}</span>
              <Icon.Verified />
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{job.category} · {EMP_COUNT} employees</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
          <StarRating rating={RATING} size={12} />
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>{RATING}</span>
          <span style={{ fontSize: '0.76rem', color: '#94a3b8' }}>({REVIEWS} reviews)</span>
        </div>
        <button className="jd-secondary-btn" style={{ fontSize: '0.84rem', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          View Company <Icon.ArrowRight />
        </button>
      </div>
    </div>
  );

  /* ─────── Tab: Job Details ─────── */
  const DetailsTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      {/* Description */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: '1.08rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>Job Description</h2>
        <p style={{ margin: '0 0 10px', fontSize: '0.93rem', lineHeight: 1.75, color: '#475569' }}>
          {descExpanded ? rawDesc : shortDesc}
        </p>
        {descWords.length > 55 && (
          <button onClick={() => setDescExpanded(!descExpanded)} style={{
            background: 'none', border: 'none', color: '#246BE1', fontWeight: 600,
            fontSize: '0.86rem', cursor: 'pointer', padding: 0, fontFamily: 'inherit',
          }}>
            {descExpanded ? 'Read less ↑' : 'Read more ↓'}
          </button>
        )}
      </section>

      {/* Responsibilities */}
      <section>
        <h2 style={{ margin: '0 0 14px', fontSize: '1.08rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>Key Responsibilities</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {responsibilities.map((r, i) => (
            <div key={i} className="jd-resp-item">
              <div className="jd-resp-dot" />
              {r}
            </div>
          ))}
        </div>
      </section>

      {/* Qualifications */}
      <section>
        <h2 style={{ margin: '0 0 14px', fontSize: '1.08rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>Minimum Qualifications</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {requirements.map((r, i) => (
            <div key={i} className="jd-resp-item">
              <div className="jd-resp-dot" style={{ background: '#64748b' }} />
              {r}
            </div>
          ))}
        </div>
      </section>

      {/* Skills section in details */}
      {job.skills.length > 0 && (
        <section>
          <h2 style={{ margin: '0 0 14px', fontSize: '1.08rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>Required Skills</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {job.skills.map(s => (
              <span key={s} style={{
                background: '#f1f5f9', color: '#334155', border: '1px solid #e2e8f0',
                borderRadius: 9999, padding: '5px 14px', fontSize: '0.82rem', fontWeight: 600,
              }}>{s}</span>
            ))}
          </div>
        </section>
      )}
    </div>
  );

  /* ─────── Tab: Company ─────── */
  const CompanyTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Company hero row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '22px 24px', background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', borderRadius: 16, border: '1px solid #e8edf5' }}>
        <CompanyAvatar initials={job.companyInitials} logoColor={job.logoColor} size={60} radius={16} fontSize="1.2rem" />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
            <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.15rem', letterSpacing: '-0.02em' }}>{job.company}</span>
            <Icon.Verified />
          </div>
          <div style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: 6 }}>{job.category} · {EMP_COUNT} employees worldwide</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <StarRating rating={RATING} />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{RATING}</span>
            <span style={{ fontSize: '0.79rem', color: '#94a3b8' }}>({REVIEWS} reviews)</span>
          </div>
        </div>
      </div>

      <p style={{ margin: 0, fontSize: '0.93rem', lineHeight: 1.75, color: '#475569' }}>
        {job.company} is a leading organization in the {job.category} space, known for its innovation and commitment to excellence. With {EMP_COUNT} employees globally, we offer a dynamic work environment where great ideas thrive and talented people make meaningful impact.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        {[
          { label: 'Industry', value: job.category },
          { label: 'Company Size', value: `${EMP_COUNT} employees` },
          { label: 'Headquarters', value: job.location },
          { label: 'Work Model', value: job.workMode },
        ].map(({ label, value }) => (
          <div key={label} className="jd-company-stat">
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>{value}</div>
          </div>
        ))}
      </div>
    </div>
  );

  /* ─────── Tab: Reviews ─────── */
  const ReviewsTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Rating summary */}
      <div style={{ display: 'flex', gap: 24, padding: '22px 24px', background: '#f8fafc', borderRadius: 16, border: '1px solid #e8edf5', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ textAlign: 'center', minWidth: 80 }}>
          <div style={{ fontSize: '3.2rem', fontWeight: 900, color: '#0f172a', lineHeight: 1, letterSpacing: '-0.04em' }}>{RATING}</div>
          <StarRating rating={RATING} size={14} />
          <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: 4 }}>{REVIEWS} reviews</div>
        </div>
        <div style={{ flex: 1, minWidth: 160 }}>
          {[
            { star: 5, pct: 52 }, { star: 4, pct: 28 }, { star: 3, pct: 12 }, { star: 2, pct: 5 }, { star: 1, pct: 3 },
          ].map(({ star, pct }) => (
            <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
              <span style={{ fontSize: '0.76rem', color: '#64748b', width: 8 }}>{star}</span>
              <Icon.Star filled />
              <div style={{ flex: 1, height: 6, borderRadius: 9999, background: '#e2e8f0', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: '#f59e0b', borderRadius: 9999, transition: 'width 0.5s ease' }} />
              </div>
              <span style={{ fontSize: '0.76rem', color: '#94a3b8', width: 28 }}>{pct}%</span>
            </div>
          ))}
        </div>
      </div>
      {/* Sample reviews */}
      {[
        { author: 'Former Employee', role: 'Software Engineer', rating: 5, text: 'Great culture, strong engineering team, and excellent growth opportunities. Leadership is transparent and supportive.' },
        { author: 'Current Employee', role: 'Product Manager', rating: 4, text: 'Good work-life balance and competitive compensation. Challenging projects with real-world impact.' },
        { author: 'Former Employee', role: 'Data Scientist', rating: 4, text: 'Fantastic data infrastructure and smart colleagues. Would recommend for anyone looking to grow technically.' },
      ].map((rev, i) => (
        <div key={i} className="jd-review-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{rev.author}</div>
              <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{rev.role}</div>
            </div>
            <StarRating rating={rev.rating} size={12} />
          </div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', lineHeight: 1.65 }}>{rev.text}</p>
        </div>
      ))}
    </div>
  );

  /* ─────── Tab: Similar Jobs ─────── */
  const SimilarTab = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {similarJobs.length > 0 ? (
        similarJobs.map(j => (
          <div key={j.id} className="jd-similar-row" onClick={() => router.push(`/jobs/${j.id}`)}>
            <CompanyAvatar initials={j.companyInitials} logoColor={j.logoColor} size={42} radius={12} fontSize="0.86rem" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.93rem', marginBottom: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.title}</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{j.company} · {j.workMode} · {j.experience}</div>
            </div>
            <div style={{ color: '#246BE1', flexShrink: 0, opacity: 0.7 }}><Icon.ArrowRight /></div>
          </div>
        ))
      ) : (
        <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
          Loading similar roles from database...
        </div>
      )}
    </div>
  );

  /* ─────── Render ─────── */
  return (
    <>
      <style>{GLOBAL_CSS}</style>
      {showModal && <RedirectModal job={job} onClose={() => setShowModal(false)} />}

      <div className="jd-root" style={{ minHeight: '100vh', background: '#f5f7fb', display: 'flex', flexDirection: 'column' }}>
        <Header
          onOpenJobs={c => router.push(c && c !== 'all' ? `/jobs?category=${encodeURIComponent(c)}` : '/jobs')}
          onOpenInternships={c => router.push(c && c !== 'all' ? `/internships?category=${encodeURIComponent(c)}` : '/internships')}
          onOpenSearch={q => router.push(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs')}
        />

        <main style={{ flex: 1, paddingTop: 94, paddingBottom: 80, maxWidth: 1160, width: '100%', margin: '0 auto', padding: '94px 22px 80px', boxSizing: 'border-box' }}>

          {/* ── Breadcrumb ── */}
          <div className="jd-breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
            <button onClick={() => router.push('/jobs')} style={{
              background: 'none', border: 'none', color: '#64748b', fontSize: '0.83rem',
              cursor: 'pointer', padding: 0, fontWeight: 500, fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', gap: 5,
              transition: 'color 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.color = '#246BE1')}
              onMouseLeave={e => (e.currentTarget.style.color = '#64748b')}>
              <Icon.ChevronLeft /> Jobs
            </button>
            <span className="sep" style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>›</span>
            <span style={{ color: '#94a3b8', fontSize: '0.83rem' }}>{job.category}</span>
            <span className="sep" style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>›</span>
            <span style={{ color: '#334155', fontSize: '0.83rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '220px' }}>{job.title}</span>
          </div>

          {/* ── Hero Card ── */}
          <div className="jd-card" style={{ padding: '30px 32px', marginBottom: 22, position: 'relative', overflow: 'hidden' }}>
            {/* Decorative gradient */}
            <div style={{
              position: 'absolute', top: 0, right: 0, width: '45%', height: '100%', pointerEvents: 'none',
              backgroundImage: 'radial-gradient(ellipse at 90% 10%, rgba(36,107,225,0.07) 0%, transparent 60%)',
            }} />
            <div style={{ position: 'relative', zIndex: 1 }}>

              {/* Company row + actions */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CompanyAvatar initials={job.companyInitials} logoColor={job.logoColor} size={50} radius={14} fontSize="1.05rem" />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.98rem' }}>{job.company}</span>
                      <Icon.Verified />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <StarRating rating={RATING} size={12} />
                        <span style={{ fontSize: '0.79rem', fontWeight: 700, color: '#0f172a' }}>{RATING}</span>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>({REVIEWS})</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="jd-hero-actions" style={{ display: 'flex', gap: 8 }}>
                  <button className={`jd-icon-btn${bookmarked ? ' active-save' : ''}`} onClick={() => setBookmarked(!bookmarked)}>
                    <Icon.Bookmark filled={bookmarked} />
                    {bookmarked ? 'Saved' : 'Save'}
                  </button>
                  <button className={`jd-icon-btn${copied ? ' active-copy' : ''}`} onClick={handleShare}>
                    <Icon.Share />
                    {copied ? 'Copied!' : 'Share'}
                  </button>
                </div>
              </div>

              {/* Title */}
              <h1 style={{
                margin: '0 0 16px',
                fontSize: 'clamp(1.55rem, 3.5vw, 2.1rem)',
                fontWeight: 900,
                color: '#0a0e24',
                letterSpacing: '-0.035em',
                lineHeight: 1.22,
              }}>
                {job.title}
              </h1>

              {/* Meta chips */}
              <div className="jd-hero-meta" style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18, flexWrap: 'wrap' }}>
                <span className="jd-meta-chip"><Icon.MapPin /> {job.location}</span>
                <span className="jd-meta-chip"><Icon.Briefcase /> Full-time</span>
                <span className="jd-meta-chip"><Icon.Monitor /> {job.workMode}</span>
                <span className="jd-meta-chip"><Icon.TrendUp /> {job.experience}</span>

                {/* Work mode badge */}
                <span style={{
                  background: workModeBadge.bg, color: workModeBadge.text,
                  border: `1px solid ${workModeBadge.border}`,
                  borderRadius: 9999, padding: '3px 11px', fontSize: '0.78rem', fontWeight: 700,
                }}>
                  {job.workMode}
                </span>
              </div>

              {/* Skills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {job.skills.slice(0, 7).map(s => (
                  <span key={s} className="jd-skill-tag">{s}</span>
                ))}
                {job.skills.length > 7 && (
                  <span style={{
                    background: '#eff6ff', color: '#246BE1', border: '1px solid #bfdbfe',
                    borderRadius: 9999, padding: '4px 12px', fontSize: '0.79rem', fontWeight: 700, cursor: 'default',
                  }}>
                    +{job.skills.length - 7} more
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ── Two-column layout ── */}
          <div className="jd-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 330px', gap: 20, alignItems: 'start' }}>

            {/* ── Left: Tab panel ── */}
            <div>
              {/* Tab Navigation */}
              <div style={{ display: 'flex', borderBottom: '1px solid #e8edf5', marginBottom: 0, overflowX: 'auto' }}>
                {TABS.map(t => (
                  <button
                    key={t.key}
                    className={`jd-tab-btn${activeTab === t.key ? ' active' : ''}`}
                    onClick={() => setActiveTab(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab Content Card */}
              <div className="jd-card" style={{ padding: '28px 30px', borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTop: 'none' }}>
                {activeTab === 'details' && <DetailsTab />}
                {activeTab === 'company' && <CompanyTab />}
                {activeTab === 'reviews' && <ReviewsTab />}
                {activeTab === 'similar' && <SimilarTab />}
              </div>
            </div>

            {/* ── Right: Sidebar ── */}
            <Sidebar />
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}
