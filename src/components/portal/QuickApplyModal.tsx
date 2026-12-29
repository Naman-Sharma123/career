'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  X,
  Zap,
  FileText,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Upload,
  UserCheck,
  AlertCircle,
} from 'lucide-react';
import type { StoredResume } from '@/lib/career-types';
import { loadProfile, trackJobApplyClick } from '@/lib/career-client';
import { useAuth } from '@/components/authentations';

export interface QuickApplyJob {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  workMode?: string;
  sourceUrl?: string;
  resolvedUrl?: string;
  atsProvider?: string;
  description?: string;
  matchScore?: number;
}

export default function QuickApplyModal({
  job,
  resumes,
  isAuthenticated,
  sourcePage = 'jobs',
  onClose,
  onApplied,
}: {
  job: QuickApplyJob | null;
  resumes: StoredResume[];
  isAuthenticated: boolean;
  sourcePage?: string;
  onClose: () => void;
  onApplied?: (jobId: string) => void;
}) {
  const { user, openAuthModal } = useAuth();
  const effectiveAuth = isAuthenticated || Boolean(user);

  const defaultRes = resumes.find((r) => r.isDefault) || resumes[0];
  const [selectedResumeId, setSelectedResumeId] = useState<string>(defaultRes?.id || '');
  const [method, setMethod] = useState<'quick-apply' | 'tailored' | 'external-ats'>('quick-apply');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [savedToDb, setSavedToDb] = useState(false);

  useEffect(() => {
    if (!job) return;
    setSelectedResumeId((resumes.find((r) => r.isDefault) || resumes[0])?.id || '');
    setMethod('quick-apply');
    setErrorMsg('');
    setDone(false);
    setSavedToDb(false);
    setCoverNote(
      `Hi ${job.company} team, I'm excited to apply for the ${job.title} role. My background aligns strongly with your requirements.`
    );

    // Pre-fill applicant details from signed-in account or saved profile
    if (user) {
      setFullName((prev) => prev || user.name || '');
      setEmail((prev) => prev || user.email || '');
      setPhone((prev) => prev || user.mobile || '');
    }
    loadProfile(effectiveAuth, user ? { name: user.name, email: user.email, phone: user.mobile } : undefined)
      .then(({ profile }) => {
        if (profile.fullName) setFullName(profile.fullName);
        if (profile.email) setEmail(profile.email);
        if (profile.phone) setPhone(profile.phone);
        if (profile.linkedinUrl) setLinkedinUrl(profile.linkedinUrl);
        if (profile.portfolioUrl) setPortfolioUrl(profile.portfolioUrl);
      })
      .catch(() => {});
  }, [job, resumes, user, effectiveAuth]);

  if (!job) return null;

  const selectedResume = resumes.find((r) => r.id === selectedResumeId);
  const externalUrl =
    job.resolvedUrl || job.sourceUrl || `/api/jobs/${encodeURIComponent(job.id)}/apply`;

  const handleApply = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg('');

    if (method === 'quick-apply' && !effectiveAuth) {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const applyType = method === 'external-ats' ? 'external_site' : 'quick_apply';
      const result = await trackJobApplyClick({
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        workMode: job.workMode,
        sourceUrl: job.sourceUrl,
        applyUrl: externalUrl,
        atsProvider: job.atsProvider || 'Direct',
        resumeId: selectedResume?.id,
        resumeTitle: selectedResume?.title,
        coverNote: coverNote.trim() || undefined,
        matchScore: job.matchScore,
        applyType,
        applicantName: fullName.trim() || user?.name || undefined,
        applicantEmail: email.trim().toLowerCase() || user?.email || undefined,
        applicantPhone: phone.trim() || user?.mobile || undefined,
        linkedinUrl: linkedinUrl.trim() || undefined,
        portfolioUrl: portfolioUrl.trim() || undefined,
        sourcePage,
      });

      if (!result.ok && applyType === 'quick_apply') {
        setErrorMsg(result.error || 'Could not submit application. Please check your details.');
        return;
      }

      setSavedToDb(result.ok);
      if (method === 'external-ats' && typeof window !== 'undefined') {
        window.open(externalUrl, '_blank', 'noopener,noreferrer');
      }
      setDone(true);
      onApplied?.(job.id);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1500,
        background: 'rgba(10, 12, 10, 0.65)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        className="pt-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '580px',
          padding: '24px',
          maxHeight: '92vh',
          overflowY: 'auto',
          color: '#151714',
          background: '#FFFFFF',
          borderRadius: '20px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
              <span
                className="sig-mono"
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  background: '#E2FC55',
                  color: '#151714',
                  padding: '3px 9px',
                  borderRadius: '999px',
                }}
              >
                QUICK APPLY
              </span>
              {effectiveAuth ? (
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#166534',
                    background: '#DCFCE7',
                    padding: '3px 8px',
                    borderRadius: '999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <UserCheck size={12} /> Signed in
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#1D4ED8',
                    background: '#DBEAFE',
                    border: 'none',
                    padding: '3px 8px',
                    borderRadius: '999px',
                    cursor: 'pointer',
                  }}
                >
                  Sign in to auto-fill →
                </button>
              )}
              {job.matchScore ? (
                <span className="sig-mono" style={{ fontSize: '0.74rem', color: '#4D7C0F', fontWeight: 700 }}>
                  {job.matchScore}% Match
                </span>
              ) : null}
            </div>
            <h2 style={{ fontSize: '1.24rem', fontWeight: 700, lineHeight: 1.25 }}>{job.title}</h2>
            <p style={{ fontSize: '0.86rem', color: '#525750', marginTop: '2px' }}>
              {job.company} · {job.location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              border: '1px solid #E4E3DC',
              background: '#F7F6F1',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={17} />
          </button>
        </div>

        {!effectiveAuth ? (
          <div style={{ textAlign: 'center', padding: '28px 14px' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '16px',
                background: '#151714',
                color: '#E2FC55',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '12px',
              }}
            >
              <Zap size={24} fill="#E2FC55" />
            </div>
            <h3 style={{ fontSize: '1.18rem', fontWeight: 700 }}>
              Sign in or sign up to apply
            </h3>
            <p style={{ fontSize: '0.86rem', color: '#525750', marginTop: '6px', maxWidth: '360px', marginInline: 'auto', lineHeight: 1.5 }}>
              Create a free account to apply to <strong>{job.company}</strong> with Quick Apply or Apply on Site, and track every application in one place.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAuthModal('signup');
                }}
                style={{
                  padding: '11px 22px',
                  borderRadius: '999px',
                  border: 'none',
                  background: '#151714',
                  color: '#E2FC55',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Create Free Account →
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAuthModal('login');
                }}
                style={{
                  padding: '11px 20px',
                  borderRadius: '999px',
                  border: '1px solid #DCD7CA',
                  background: '#FFFFFF',
                  color: '#151714',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Sign in
              </button>
            </div>
          </div>
        ) : done ? (
          <div style={{ textAlign: 'center', padding: '26px 12px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: '#E2FC55',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '12px',
              }}
            >
              <CheckCircle2 size={28} color="#151714" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
              {method === 'external-ats' ? 'Opened Company Careers Site!' : 'Application Submitted!'}
            </h3>
            <p style={{ fontSize: '0.89rem', color: '#525750', marginTop: '6px' }}>
              {job.title} at <strong>{job.company}</strong>{' '}
              {savedToDb ? 'has been recorded in our database.' : 'is saved to your tracker.'}
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '18px', flexWrap: 'wrap' }}>
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '10px 16px',
                  borderRadius: '999px',
                  background: '#151714',
                  color: '#FFFFFF',
                  fontSize: '0.83rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                Apply on Site <ExternalLink size={14} />
              </a>
              <Link
                href="/applications"
                onClick={onClose}
                style={{
                  padding: '10px 16px',
                  borderRadius: '999px',
                  background: '#E2FC55',
                  color: '#151714',
                  fontSize: '0.83rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                View Applications
              </Link>
            </div>
            {!effectiveAuth && (
              <p style={{ fontSize: '0.78rem', color: '#6B7280', marginTop: '14px' }}>
                Want to track all applications across devices?{' '}
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: '#151714',
                    fontWeight: 700,
                    textDecoration: 'underline',
                    cursor: 'pointer',
                  }}
                >
                  Create a free account
                </button>
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
            {/* Method Picker */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {[
                { id: 'quick-apply', label: 'Quick Apply', icon: Zap },
                { id: 'tailored', label: 'Tailor First', icon: Sparkles },
                { id: 'external-ats', label: 'Apply on Site', icon: ExternalLink },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMethod(opt.id as any);
                      setErrorMsg('');
                    }}
                    style={{
                      padding: '10px 8px',
                      borderRadius: '14px',
                      border: '1px solid',
                      borderColor: active ? '#151714' : '#E4E3DC',
                      background: active ? '#151714' : '#F7F6F1',
                      color: active ? '#FFFFFF' : '#151714',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Icon size={16} color={active ? '#E2FC55' : '#151714'} />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {method === 'tailored' ? (
              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  background: '#F7F6F1',
                  border: '1px solid #E4E3DC',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                  Tailor your resume to {job.title}
                </div>
                <p style={{ fontSize: '0.84rem', color: '#525750' }}>
                  Open this role directly inside Resume Studio to match missing keywords and export a tailored PDF or LaTeX resume before applying.
                </p>
                <Link
                  href={`/resume?targetTitle=${encodeURIComponent(job.title)}&company=${encodeURIComponent(job.company)}&jd=${encodeURIComponent((job.description || '').slice(0, 1200))}`}
                  onClick={() => {
                    trackJobApplyClick({
                      jobId: job.id,
                      jobTitle: job.title,
                      company: job.company,
                      applyType: 'tailored',
                      applyUrl: externalUrl,
                      atsProvider: job.atsProvider || 'Direct',
                      sourcePage,
                    }).catch(() => {});
                    onClose();
                  }}
                  style={{
                    width: '100%',
                    padding: '11px 16px',
                    borderRadius: '12px',
                    background: '#E2FC55',
                    color: '#151714',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Sparkles size={15} /> Open in Resume Studio
                </Link>
              </div>
            ) : (
              <>
                {method === 'quick-apply' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                        Full Name {!effectiveAuth && <span style={{ color: '#DC2626' }}>*</span>}
                      </label>
                      <input
                        type="text"
                        required={!effectiveAuth}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                        Email {!effectiveAuth && <span style={{ color: '#DC2626' }}>*</span>}
                      </label>
                      <input
                        type="email"
                        required={!effectiveAuth}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                        LinkedIn / Portfolio
                      </label>
                      <input
                        type="url"
                        value={linkedinUrl}
                        onChange={(e) => setLinkedinUrl(e.target.value)}
                        placeholder="https://linkedin.com/in/..."
                        style={inputStyle}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                    Choose Stored Resume
                  </label>
                  {resumes.length > 0 ? (
                    <select
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                      style={inputStyle}
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title} ({r.mode.toUpperCase()}){r.isDefault ? ' — Default' : ''}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: '#F7F6F1',
                        border: '1px solid #E4E3DC',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <span style={{ fontSize: '0.8rem', color: '#525750', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <FileText size={14} /> No stored resume yet
                      </span>
                      <Link
                        href="/resume"
                        onClick={onClose}
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          textDecoration: 'underline',
                          color: '#151714',
                        }}
                      >
                        <Upload size={12} /> Create / Upload
                      </Link>
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                    Quick Cover Note (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>

                {errorMsg && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: '#FEF2F2',
                      border: '1px solid #FECACA',
                      color: '#991B1B',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}
                  >
                    <AlertCircle size={14} /> {errorMsg}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackJobApplyClick({
                        jobId: job.id,
                        jobTitle: job.title,
                        company: job.company,
                        applyType: 'external_site',
                        applyUrl: externalUrl,
                        atsProvider: job.atsProvider || 'Direct',
                        applicantName: fullName.trim() || undefined,
                        applicantEmail: email.trim().toLowerCase() || undefined,
                        sourcePage,
                      }).catch(() => {});
                    }}
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: '#374151',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      textDecoration: 'underline',
                    }}
                  >
                    Apply directly on {job.company} site <ExternalLink size={12} />
                  </a>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={onClose}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '999px',
                        border: '1px solid #DCD7CA',
                        background: '#FFFFFF',
                        color: '#151714',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      style={{
                        padding: '10px 18px',
                        borderRadius: '999px',
                        border: 'none',
                        background: '#151714',
                        color: '#E2FC55',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Zap size={14} fill="#E2FC55" />
                      {submitting
                        ? 'Submitting...'
                        : method === 'external-ats'
                        ? 'Track & Apply on Site'
                        : 'Submit Quick Apply'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 11px',
  borderRadius: '10px',
  border: '1px solid #D5D0C3',
  background: '#FAF9F5',
  color: '#151714',
  fontSize: '0.84rem',
  outline: 'none',
  fontFamily: 'inherit',
};
