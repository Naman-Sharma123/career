'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import type { InternshipListing } from '@/data/listingsData';
import { fetchLiveJobById } from '@/lib/api';

export default function InternshipDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [internship, setInternship] = useState<InternshipListing | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const live = await fetchLiveJobById(id);
        if (mounted && live) {
          setInternship({
            id: live.id,
            title: live.title.toLowerCase().includes('intern') ? live.title : `${live.title} Intern`,
            company: live.company,
            companyInitials: live.companyInitials,
            logoColor: live.logoColor,
            category: live.category,
            location: live.location,
            workMode: live.workMode,
            duration: '6 Months',
            stipend: live.salary && !live.salary.includes('/ yr') ? live.salary : '₹35,000 - ₹55,000 / month',
            stipendMin: 35000,
            eligibility: 'Pre-final & Final Year Students',
            skills: live.skills,
            postedDate: live.postedDate,
            applicants: live.applicants,
            featured: live.featured,
            cohort: 'Summer 2026 Cohort',
            description: live.description,
            responsibilities: live.responsibilities,
            requirements: live.requirements,
            perks: live.perks,
          });
        }
      } catch (err) {
        console.error('Failed to load dynamic internship details:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string>('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    college: '',
    graduationYear: '2026',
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

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
        <Header
          onOpenJobs={(category) => router.push(category && category !== 'all' ? `/jobs?category=${encodeURIComponent(category)}` : '/jobs')}
          onOpenInternships={(category) => router.push(category && category !== 'all' ? `/internships?category=${encodeURIComponent(category)}` : '/internships')}
          onOpenSearch={(q) => router.push(q ? `/internships?q=${encodeURIComponent(q)}` : '/internships')}
        />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 94 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 44, height: 44, border: '3.5px solid #e2e8f0', borderTopColor: '#059669', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 0.7s linear infinite' }} />
            <p style={{ color: '#0f172a', fontWeight: 750, fontSize: '1.05rem', margin: '0 0 6px' }}>Querying Dynamic Database…</p>
            <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>Fetching internship #{id?.slice(0, 8)}</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!internship) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
        <Header
          onOpenJobs={(category) => router.push(category && category !== 'all' ? `/jobs?category=${encodeURIComponent(category)}` : '/jobs')}
          onOpenInternships={(category) => router.push(category && category !== 'all' ? `/internships?category=${encodeURIComponent(category)}` : '/internships')}
          onOpenSearch={(q) => router.push(q ? `/internships?q=${encodeURIComponent(q)}` : '/internships')}
        />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '94px 24px' }}>
          <div style={{ textAlign: 'center', maxWidth: 440 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🎓</div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>Role Not Found in Database</h2>
            <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 20px', lineHeight: 1.5 }}>
              This internship is no longer active in the production database or the ID is invalid.
            </p>
            <button
              onClick={() => router.push('/internships')}
              style={{
                backgroundColor: '#059669',
                color: '#fff',
                border: 'none',
                borderRadius: 12,
                padding: '11px 22px',
                fontSize: '0.92rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ← Back to Live Internships
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const modeBadge = getWorkModeBadgeColor(internship.workMode);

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
        onOpenSearch={(q) => router.push(q ? `/internships?q=${encodeURIComponent(q)}` : '/internships')}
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
              onClick={() => router.push('/internships')}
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
                e.currentTarget.style.borderColor = '#059669';
                e.currentTarget.style.color = '#059669';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.color = '#171A40';
              }}
            >
              ← Back to All Internships
            </button>

            <span style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>/</span>
            <span style={{ color: '#64748b', fontSize: '0.86rem', fontWeight: 500 }}>{internship.category}</span>
            <span style={{ color: '#cbd5e1', fontSize: '0.85rem' }}>/</span>
            <span style={{ color: '#0f172a', fontSize: '0.86rem', fontWeight: 600 }}>{internship.company}</span>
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
              {copied ? '✓ Link Copied' : '🔗 Share Track'}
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
              {bookmarked ? '★ Saved' : '☆ Save Track'}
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
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '400px',
              height: '100%',
              backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(16, 185, 129, 0.08) 0%, transparent 70%)',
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
                  background: internship.logoColor,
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
                {internship.companyInitials}
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e293b' }}>
                    {internship.company}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      backgroundColor: '#ecfdf5',
                      color: '#059669',
                      border: '1px solid #a7f3d0',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                    }}
                  >
                    ✓ Verified Fast Track Cohort
                  </span>

                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      backgroundColor: '#e0f2fe',
                      color: '#0284c7',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                    }}
                  >
                    {internship.cohort}
                  </span>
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
                  {internship.title}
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
                    {internship.workMode}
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
                    ⏱ {internship.duration}
                  </span>

                  <span
                    style={{
                      backgroundColor: '#fef3c7',
                      color: '#92400e',
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                    }}
                  >
                    🎓 {internship.eligibility}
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
                    📍 {internship.location}
                  </span>

                  <span style={{ fontSize: '0.82rem', color: '#64748b', marginLeft: '4px' }}>
                    • Posted {internship.postedDate} • <strong>{internship.applicants}</strong> candidates applied
                  </span>
                </div>
              </div>
            </div>

            {/* Stipend Box */}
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
                Guaranteed Stipend
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#059669', margin: '4px 0 2px' }}>
                {internship.stipend}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#0284c7', fontWeight: 600 }}>
                ✓ Certificate + PPO Opportunity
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
          {/* ── Left Column: Detailed Track Information ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Section 1: Overview */}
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
                About this Internship Track
              </h2>
              <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.7, color: '#334155' }}>
                {internship.description}
              </p>
            </div>

            {/* Section 2: What You Will Do */}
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
                What You Will Work On
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {internship.responsibilities.map((resp, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '6px',
                        backgroundColor: '#ecfdf5',
                        color: '#059669',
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

            {/* Section 3: Eligibility & Skills */}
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
                Eligibility & Prerequisites
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {internship.requirements.map((req, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#059669',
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

            {/* Section 4: Skills Learned & Practiced */}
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
                Skills You Will Hone
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {internship.skills.map((skill) => (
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

            {/* Section 5: Perks & Learning Benefits */}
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
                Internship Benefits & PPO Path
              </h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                {internship.perks.map((perk, idx) => (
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
                    <span style={{ fontSize: '1.2rem' }}>🎓</span>
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#334155' }}>
                      {perk}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right Column: Full Page Apply Form & Cohort Snapshot ── */}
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
                        Cohort 2026 Admissions
                      </span>
                    </div>
                    <h3 style={{ margin: '0 0 6px', fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
                      Apply for this Cohort
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.86rem', color: '#64748b' }}>
                      Direct admission review by {internship.company} mentorship team.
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
                        placeholder="you@college.edu / you@gmail.com"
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
                        College / University Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. IIT, NIT, BITS, VIT..."
                        value={formData.college}
                        onChange={(e) => setFormData({ ...formData, college: e.target.value })}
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
                        GitHub / Portfolio / LinkedIn Profile
                      </label>
                      <input
                        type="url"
                        placeholder="https://github.com/..."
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
                        Resume / Project PDF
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
                        Why are you excited for this internship?
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Tell us what you want to learn and achieve in this cohort..."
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
                        backgroundColor: '#059669',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '14px 20px',
                        fontSize: '0.96rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)',
                        transition: 'transform 0.15s ease, background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#047857')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#059669')}
                    >
                      Submit Internship Application →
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
                    Application Received!
                  </h3>
                  <p style={{ margin: '0 0 20px', fontSize: '0.9rem', color: '#64748b', lineHeight: 1.5 }}>
                    Your application for <strong>{internship.title}</strong> at <strong>{internship.company}</strong> has been transmitted to the cohort admissions panel.
                  </p>
                  <button
                    onClick={() => router.push('/internships')}
                    style={{
                      backgroundColor: '#059669',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '10px 20px',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Explore More Internships
                  </button>
                </div>
              )}
            </div>

            {/* Cohort Overview Card */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '24px 28px',
                border: '1px solid #e2e8f0',
              }}
            >
              <h4 style={{ margin: '0 0 12px', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                Track Details
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: '#475569' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Cohort Track</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{internship.cohort}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Mentorship</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>1-on-1 Senior Staff</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Stipend Schedule</span>
                  <span style={{ fontWeight: 600, color: '#059669' }}>Monthly Direct Deposit</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Pre-Placement Offer</span>
                  <span style={{ fontWeight: 600, color: '#0284c7' }}>High Performance PPO</span>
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
