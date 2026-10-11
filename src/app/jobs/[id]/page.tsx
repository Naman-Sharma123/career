'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getJobById, DYNAMIC_JOBS, JobListing } from '@/data/listingsData';
import { fetchLiveJobById } from '@/lib/api';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [job, setJob] = useState<JobListing>(() => getJobById(id) || DYNAMIC_JOBS[0]);
  const [isLoading, setIsLoading] = useState(true);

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
    return () => {
      isMounted = false;
    };
  }, [id]);

  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string>('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    portfolioUrl: '',
    notes: '',
  });

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFileName(e.target.files[0].name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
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

  const modeBadge = getWorkModeBadgeColor(job.workMode);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* ── Fixed Skye Floating Navbar ── */}
      <Header
        onOpenJobs={(category) => {
          if (category && category !== 'all') {
            router.push(`/jobs?category=${encodeURIComponent(category)}`);
          } else {
            router.push('/jobs');
          }
        }}
        onOpenInternships={(category) => {
          if (category && category !== 'all') {
            router.push(`/internships?category=${encodeURIComponent(category)}`);
          } else {
            router.push('/internships');
          }
        }}
        onOpenSearch={(q) => router.push(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs')}
      />

      {/* ── Main Full Page Container ── */}
      <main
        style={{
          flex: 1,
          paddingTop: '94px',
          paddingBottom: '80px',
          maxWidth: '1240px',
          width: '100%',
          margin: '0 auto',
          paddingLeft: '24px',
          paddingRight: '24px',
          boxSizing: 'border-box',
        }}
      >
        {/* Breadcrumb & Navigation Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => router.push('/jobs')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '6px 14px',
                color: '#171A40',
                fontSize: '0.86rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#246BE1';
                e.currentTarget.style.color = '#246BE1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.color = '#171A40';
              }}
            >
              ← Back to All Jobs
            </button>

            <span style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>/</span>
            <span style={{ color: '#64748b', fontSize: '0.86rem', fontWeight: 500 }}>{job.category}</span>
            <span style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>/</span>
            <span style={{ color: '#0f172a', fontSize: '0.86rem', fontWeight: 600 }}>{job.company}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={handleShare}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: copied ? '#ecfdf5' : '#ffffff',
                border: '1px solid',
                borderColor: copied ? '#a7f3d0' : '#e2e8f0',
                borderRadius: '10px',
                padding: '6px 12px',
                fontSize: '0.84rem',
                color: copied ? '#059669' : '#475569',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {copied ? '✓ Link Copied' : '🔗 Share Job'}
            </button>

            <button
              onClick={() => setBookmarked(!bookmarked)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: bookmarked ? '#fef3c7' : '#ffffff',
                border: '1px solid',
                borderColor: bookmarked ? '#fde68a' : '#e2e8f0',
                borderRadius: '10px',
                padding: '6px 12px',
                fontSize: '0.84rem',
                color: bookmarked ? '#d97706' : '#475569',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {bookmarked ? '★ Saved' : '☆ Save Job'}
            </button>
          </div>
        </div>

        {/* ── Full Page Hero Banner ── */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            padding: '32px 36px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 20px rgba(23, 26, 64, 0.04)',
            marginBottom: '32px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Subtle decorative background gradient glow */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '400px',
              height: '100%',
              backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(36, 107, 225, 0.07) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '24px',
              flexWrap: 'wrap',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', flex: '1 1 500px' }}>
              {/* Company Large Logo */}
              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '18px',
                  background: job.logoColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '1.6rem',
                  boxShadow: '0 6px 16px rgba(0, 0, 0, 0.12)',
                  flexShrink: 0,
                }}
              >
                {job.companyInitials}
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e293b' }}>
                    {job.company}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      backgroundColor: '#eff6ff',
                      color: '#246BE1',
                      border: '1px solid #bfdbfe',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                    }}
                  >
                    ✓ Verified Direct Employer
                  </span>

                  {job.urgentlyHiring && (
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        backgroundColor: '#fef2f2',
                        color: '#dc2626',
                        border: '1px solid #fecaca',
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      🔥 Urgently Hiring
                    </span>
                  )}
                </div>

                <h1
                  style={{
                    margin: '0 0 12px',
                    fontSize: '2.3rem',
                    fontWeight: 800,
                    color: '#0f172a',
                    letterSpacing: '-0.03em',
                    lineHeight: 1.2,
                  }}
                >
                  {job.title}
                </h1>

                {/* Badges Bar */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  <span
                    style={{
                      backgroundColor: modeBadge.bg,
                      color: modeBadge.text,
                      border: `1px solid ${modeBadge.border}`,
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                    }}
                  >
                    {job.workMode}
                  </span>

                  <span
                    style={{
                      backgroundColor: '#f1f5f9',
                      color: '#334155',
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                    }}
                  >
                    {job.experience}
                  </span>

                  <span
                    style={{
                      backgroundColor: '#f8fafc',
                      color: '#475569',
                      border: '1px solid #e2e8f0',
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      fontSize: '0.82rem',
                      fontWeight: 500,
                    }}
                  >
                    📍 {job.location}
                  </span>

                  <span style={{ fontSize: '0.82rem', color: '#64748b', marginLeft: '4px' }}>
                    • Posted {job.postedDate} • <strong>{job.applicants}</strong> candidates applied
                  </span>
                </div>
              </div>
            </div>

            {/* Compensation Box */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '18px 24px',
                textAlign: 'right',
                minWidth: '220px',
              }}
            >
              <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
                Annual Compensation
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 2px' }}>
                {job.salary}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#059669', fontWeight: 600 }}>
                ✓ Includes equity & benefits
              </div>
            </div>
          </div>
        </div>

        {/* ── Two Column Layout ── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 420px',
            gap: '32px',
            alignItems: 'start',
          }}
        >
          {/* ── Left Column: Detailed Job Information ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Section 1: About the Role */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '28px 32px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              }}
            >
              <h2
                style={{
                  margin: '0 0 16px',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  letterSpacing: '-0.01em',
                }}
              >
                About this Opportunity
              </h2>
              <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.7, color: '#334155' }}>
                {job.description}
              </p>
            </div>

            {/* Section 2: Key Responsibilities */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '28px 32px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              }}
            >
              <h2
                style={{
                  margin: '0 0 16px',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  letterSpacing: '-0.01em',
                }}
              >
                Key Responsibilities
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {job.responsibilities.map((resp, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '6px',
                        backgroundColor: '#eff6ff',
                        color: '#246BE1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                        flexShrink: 0,
                        marginTop: '2px',
                      }}
                    >
                      ✓
                    </div>
                    <span style={{ fontSize: '0.95rem', lineHeight: 1.6, color: '#334155' }}>
                      {resp}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 3: Qualifications & Requirements */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '28px 32px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              }}
            >
              <h2
                style={{
                  margin: '0 0 16px',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  letterSpacing: '-0.01em',
                }}
              >
                Candidate Qualifications & Experience
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {job.requirements.map((req, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#246BE1',
                        flexShrink: 0,
                        marginTop: '8px',
                      }}
                    />
                    <span style={{ fontSize: '0.95rem', lineHeight: 1.6, color: '#334155' }}>
                      {req}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Required Skills & Tech Stack */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '28px 32px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              }}
            >
              <h2
                style={{
                  margin: '0 0 16px',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  letterSpacing: '-0.01em',
                }}
              >
                Tech Stack & Core Competencies
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    style={{
                      backgroundColor: '#f1f5f9',
                      color: '#1e293b',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '6px 14px',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Section 5: Perks & Benefits */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '28px 32px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              }}
            >
              <h2
                style={{
                  margin: '0 0 16px',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  letterSpacing: '-0.01em',
                }}
              >
                Perks & Verified Benefits
              </h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                {job.perks.map((perk, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <span style={{ fontSize: '1.2rem' }}>✨</span>
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#334155' }}>
                      {perk}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right Column: Full Page Apply Form & Company Snapshot ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Direct Application Card */}
            <div
              id="apply-section"
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '28px 28px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 6px 24px rgba(23, 26, 64, 0.06)',
                position: 'sticky',
                top: '90px',
              }}
            >
              {!submitted ? (
                <>
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <span
                        style={{
                          backgroundColor: '#ecfdf5',
                          color: '#059669',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '9999px',
                          textTransform: 'uppercase',
                        }}
                      >
                        Fast Track Application
                      </span>
                    </div>
                    <h3 style={{ margin: '0 0 6px', fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
                      Apply for this Role
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.86rem', color: '#64748b' }}>
                      Your profile will be directly forwarded to the hiring team at {job.company}.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Navneet Kumar"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.92rem',
                          color: '#0f172a',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@domain.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.92rem',
                          color: '#0f172a',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.92rem',
                          color: '#0f172a',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                        LinkedIn / GitHub / Portfolio URL
                      </label>
                      <input
                        type="url"
                        placeholder="https://linkedin.com/in/..."
                        value={formData.portfolioUrl}
                        onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.92rem',
                          color: '#0f172a',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                        Resume / CV (PDF or Word)
                      </label>
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          border: '1.5px dashed #cbd5e1',
                          borderRadius: '10px',
                          padding: '12px 14px',
                          backgroundColor: '#f8fafc',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileChange}
                          style={{ display: 'none' }}
                        />
                        <span style={{ fontSize: '1.1rem' }}>📄</span>
                        <span style={{ fontSize: '0.85rem', color: selectedFileName ? '#0f172a' : '#64748b', fontWeight: 500 }}>
                          {selectedFileName || 'Click to select or drop resume'}
                        </span>
                      </label>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '5px' }}>
                        Cover Note / Why are you a great match?
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Briefly highlight relevant experiences and accomplishments..."
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.92rem',
                          color: '#0f172a',
                          outline: 'none',
                          resize: 'vertical',
                          boxSizing: 'border-box',
                          fontFamily: 'inherit',
                        }}
                      />
                    </div>

                    <button
                      type="submit"
                      style={{
                        marginTop: '6px',
                        backgroundColor: '#171A40',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '14px 20px',
                        fontSize: '0.96rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(23, 26, 64, 0.2)',
                        transition: 'transform 0.15s ease, background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#246BE1')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#171A40')}
                    >
                      Submit Application Now →
                    </button>
                  </form>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '36px 12px' }}>
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      backgroundColor: '#ecfdf5',
                      color: '#059669',
                      fontSize: '2rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px',
                      boxShadow: '0 4px 12px rgba(5, 150, 105, 0.15)',
                    }}
                  >
                    ✓
                  </div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
                    Application Submitted!
                  </h3>
                  <p style={{ margin: '0 0 20px', fontSize: '0.9rem', color: '#64748b', lineHeight: 1.5 }}>
                    Your application for <strong>{job.title}</strong> at <strong>{job.company}</strong> has been transmitted directly to their hiring team.
                  </p>
                  <button
                    onClick={() => router.push('/jobs')}
                    style={{
                      backgroundColor: '#246BE1',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '10px 20px',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Explore More Roles
                  </button>
                </div>
              )}
            </div>

            {/* Company Overview Card */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px 28px',
                border: '1px solid #e2e8f0',
              }}
            >
              <h4 style={{ margin: '0 0 12px', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                About {job.company}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: '#475569' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Industry</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{job.category}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Headquarters</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{job.location}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Work Environment</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{job.workMode}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Hiring Status</span>
                  <span style={{ fontWeight: 600, color: '#059669' }}>Active Review</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
