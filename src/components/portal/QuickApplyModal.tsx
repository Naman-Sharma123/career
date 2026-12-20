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
} from 'lucide-react';
import type { StoredResume } from '@/lib/career-types';
import { submitApplication } from '@/lib/career-client';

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
  onClose,
  onApplied,
}: {
  job: QuickApplyJob | null;
  resumes: StoredResume[];
  isAuthenticated: boolean;
  onClose: () => void;
  onApplied?: (jobId: string) => void;
}) {
  const defaultRes = resumes.find((r) => r.isDefault) || resumes[0];
  const [selectedResumeId, setSelectedResumeId] = useState<string>(defaultRes?.id || '');
  const [method, setMethod] = useState<'quick-apply' | 'tailored' | 'external-ats'>('quick-apply');
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (job) {
      setSelectedResumeId((resumes.find((r) => r.isDefault) || resumes[0])?.id || '');
      setMethod('quick-apply');
      setCoverNote(
        `Hi ${job.company} team, I'm excited to apply for the ${job.title} role. My background aligns strongly with your requirements.`
      );
      setDone(false);
    }
  }, [job, resumes]);

  if (!job) return null;

  const selectedResume = resumes.find((r) => r.id === selectedResumeId);
  const externalUrl = job.resolvedUrl || job.sourceUrl || `/api/jobs/${encodeURIComponent(job.id)}/apply`;

  const handleApply = async () => {
    setSubmitting(true);
    try {
      await submitApplication(
        {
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
          status: 'applied',
          matchScore: job.matchScore,
          applyMethod: method,
        },
        isAuthenticated
      );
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
          maxWidth: '540px',
          padding: '24px',
          maxHeight: '90vh',
          overflowY: 'auto',
          color: '#151714',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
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
              {job.matchScore ? (
                <span className="sig-mono" style={{ fontSize: '0.74rem', color: '#4D7C0F', fontWeight: 700 }}>
                  {job.matchScore}% Match
                </span>
              ) : null}
            </div>
            <h2 style={{ fontSize: '1.28rem', fontWeight: 700, lineHeight: 1.2 }}>{job.title}</h2>
            <p style={{ fontSize: '0.88rem', color: '#525750', marginTop: '2px' }}>
              {job.company} · {job.location}
            </p>
          </div>
          <button type="button" className="pt-btn-icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {done ? (
          <div style={{ textAlign: 'center', padding: '28px 12px' }}>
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
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Application Recorded!</h3>
            <p style={{ fontSize: '0.9rem', color: '#525750', marginTop: '6px' }}>
              {job.title} at {job.company} is now tracked in your Applications pipeline.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '18px', flexWrap: 'wrap' }}>
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pt-btn-dark"
                style={{ fontSize: '0.84rem' }}
              >
                Open Employer Site <ExternalLink size={14} />
              </a>
              <Link href="/applications" onClick={onClose} className="pt-btn-lime" style={{ fontSize: '0.84rem' }}>
                View Applications
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '18px' }}>
            {/* Method Picker */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {[
                { id: 'quick-apply', label: '1-Tap Apply', icon: Zap },
                { id: 'tailored', label: 'Tailor First', icon: Sparkles },
                { id: 'external-ats', label: 'Company ATS', icon: ExternalLink },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMethod(opt.id as any)}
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
                className="pt-card-soft"
                style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                  Tailor your resume to {job.title}
                </div>
                <p style={{ fontSize: '0.84rem', color: '#525750' }}>
                  Open this job directly inside Resume Studio to inject missing keywords and export a custom PDF or LaTeX resume before applying.
                </p>
                <Link
                  href={`/resume?targetTitle=${encodeURIComponent(job.title)}&company=${encodeURIComponent(job.company)}&jd=${encodeURIComponent((job.description || '').slice(0, 1200))}`}
                  onClick={onClose}
                  className="pt-btn-lime"
                  style={{ width: '100%' }}
                >
                  <Sparkles size={15} /> Open in Resume Studio
                </Link>
              </div>
            ) : (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                    Choose Stored Resume
                  </label>
                  {resumes.length > 0 ? (
                    <select
                      className="pt-select"
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title} ({r.mode.toUpperCase()}){r.isDefault ? ' — Default' : ''}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div
                      className="pt-card-soft"
                      style={{
                        padding: '12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <span style={{ fontSize: '0.82rem', color: '#525750', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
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
                        }}
                      >
                        <Upload size={12} /> Create / Upload
                      </Link>
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                    Quick Cover Note (optional)
                  </label>
                  <textarea
                    className="pt-textarea"
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button type="button" className="pt-pill-tab" onClick={onClose}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="pt-btn-lime"
                    onClick={handleApply}
                    disabled={submitting}
                  >
                    <Zap size={15} />
                    {submitting
                      ? 'Submitting...'
                      : method === 'external-ats'
                      ? 'Track & Open ATS'
                      : 'Submit Quick Apply'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
