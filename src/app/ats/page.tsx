'use client';

import React, { useEffect, useMemo, useRef, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ScanSearch,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Briefcase,
  Lock,
} from 'lucide-react';
import PortalShell from '@/components/portal/PortalShell';
import StripedMatchBar from '@/components/portal/StripedMatchBar';
import JourneyBar from '@/components/portal/JourneyBar';
import { useAuth } from '@/components/authentations';
import {
  getJourneyFlags,
  loadApplications,
  loadProfile,
  loadResumes,
  setJourneyFlag,
} from '@/lib/career-client';
import { analyzeResumeAgainstJob } from '@/lib/ats-engine';
import { profileToResumeData, resumeDataToPlainText } from '@/lib/resume-templates';
import { createEmptyProfile, createSampleProfile, type StoredResume, type UserProfile } from '@/lib/career-types';
import { fetchLiveJobs } from '@/lib/api';
import type { JobListing } from '@/data/listingsData';

function AtsCheckerContent() {
  const searchParams = useSearchParams();
  const { user, openAuthModal } = useAuth();
  const paramResumeId = searchParams.get('resumeId') || '';

  const [profile, setProfile] = useState<UserProfile>(createEmptyProfile());
  const [resumes, setResumes] = useState<StoredResume[]>([]);
  const [appCount, setAppCount] = useState(0);
  const [liveJobs, setLiveJobs] = useState<JobListing[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [targetTitle, setTargetTitle] = useState('Full-Stack Software Engineer');
  const [jobDescription, setJobDescription] = useState(
    'We are looking for a Full-Stack Software Engineer skilled in TypeScript, React, Next.js, Node.js, PostgreSQL, REST APIs, Docker, AWS, and CI/CD. You will architect scalable web apps, reduce latency, collaborate with product designers, and ship tested production code.'
  );
  const [flags, setFlags] = useState<{ visitedDiscover?: boolean }>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setJourneyFlag('visitedAts', true);
    setFlags(getJourneyFlags());
    const isAuth = Boolean(user);

    Promise.all([
      loadProfile(isAuth, user ? { name: user.name, email: user.email, phone: user.mobile } : undefined),
      loadResumes(isAuth),
      loadApplications(isAuth),
      fetchLiveJobs({ limit: 15 }),
    ]).then(([p, r, a, jobsRes]) => {
      setProfile(p.profile);
      setResumes(r.resumes);
      setAppCount(a.applications.length);
      if (jobsRes.jobs.length > 0) setLiveJobs(jobsRes.jobs);

      const chosen = paramResumeId
        ? r.resumes.find((item) => item.id === paramResumeId)
        : r.resumes.find((item) => item.isDefault) || r.resumes[0];

      if (chosen) {
        setSelectedResumeId(chosen.id);
        setResumeText(chosen.plainText || '');
      } else {
        const seed = p.profile.fullName ? p.profile : createSampleProfile();
        setResumeText(resumeDataToPlainText(profileToResumeData(seed)));
      }
    });
  }, [user, paramResumeId]);

  const report = useMemo(
    () => analyzeResumeAgainstJob(resumeText, jobDescription, targetTitle),
    [resumeText, jobDescription, targetTitle]
  );

  // Record authenticated ATS checks in Neon DB (debounced so typing doesn't spam DB)
  useEffect(() => {
    if (!user || !resumeText.trim()) return;
    const timer = setTimeout(() => {
      fetch('/api/ats/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          resumeText: resumeText.slice(0, 12000),
          jobDescription: jobDescription.slice(0, 8000),
          targetTitle,
        }),
      }).catch(() => {});
    }, 900);
    return () => clearTimeout(timer);
  }, [user, targetTitle, selectedResumeId]);

  const handleSelectResume = (id: string) => {
    setSelectedResumeId(id);
    const found = resumes.find((r) => r.id === id);
    if (found?.plainText) setResumeText(found.plainText);
  };

  const handleSelectLiveJob = (jobId: string) => {
    const job = liveJobs.find((j) => j.id === jobId);
    if (!job) return;
    setTargetTitle(job.title);
    setJobDescription(`${job.title} at ${job.company}\nSkills: ${(job.skills || []).join(', ')}\n\n${job.description}`);
  };

  const handleUploadTextFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type.startsWith('text/') || /\.(txt|md|tex)$/i.test(file.name)) {
      const txt = await file.text();
      setResumeText(txt);
    } else {
      setResumeText(
        `File selected: ${file.name}\n(Binary PDF/DOCX text extraction isn't enabled offline yet — paste your resume text here or build it in Resume Studio for exact scoring.)`
      );
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const completed = {
    profile: Boolean(profile.fullName),
    resume: resumes.length > 0,
    ats: true,
    discover: Boolean(flags.visitedDiscover),
    applied: appCount > 0,
  };

  return (
    <PortalShell
      pageTitle="ATS Checker & Optimizer"
      pageSubtitle="Check keyword match, impact metrics, and section hygiene before you hit apply."
      headerActions={
        <Link
          href={`/resume?targetTitle=${encodeURIComponent(targetTitle)}&jd=${encodeURIComponent(jobDescription.slice(0, 1200))}`}
          className="pt-btn-lime"
        >
          <Sparkles size={15} /> Tailor in Resume Studio
        </Link>
      }
    >
      <JourneyBar completed={completed} activeKey="ats" />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '18px',
          alignItems: 'start',
        }}
      >
        {/* LEFT: Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Resume Input */}
          <div className="pt-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '1.02rem', fontWeight: 700 }}>1. Your Resume</h2>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input ref={fileRef} type="file" accept=".txt,.md,.tex,.pdf,.docx" style={{ display: 'none' }} onChange={handleUploadTextFile} />
                <button type="button" onClick={() => fileRef.current?.click()} className="pt-pill-tab" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                  <Upload size={13} /> Upload File
                </button>
              </div>
            </div>

            {resumes.length > 0 && (
              <select
                className="pt-select"
                value={selectedResumeId}
                onChange={(e) => handleSelectResume(e.target.value)}
              >
                <option value="">Choose from Resume Vault...</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.mode.toUpperCase()})
                  </option>
                ))}
              </select>
            )}

            <textarea
              className="pt-textarea"
              rows={8}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume text here..."
              style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', lineHeight: 1.55 }}
            />
          </div>

          {/* Target Job Input */}
          <div className="pt-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <h2 style={{ fontSize: '1.02rem', fontWeight: 700 }}>2. Target Job Description</h2>
              {liveJobs.length > 0 && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.76rem', color: '#4D7C0F', fontWeight: 700 }}>
                  <Briefcase size={13} /> {liveJobs.length} live jobs loaded
                </span>
              )}
            </div>

            {liveJobs.length > 0 && (
              <select
                className="pt-select"
                defaultValue=""
                onChange={(e) => handleSelectLiveJob(e.target.value)}
              >
                <option value="">Load a live job from Skye Careers...</option>
                {liveJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} — {j.company} ({j.workMode})
                  </option>
                ))}
              </select>
            )}

            <input
              className="pt-input"
              placeholder="Target Role Title"
              value={targetTitle}
              onChange={(e) => setTargetTitle(e.target.value)}
            />

            <textarea
              className="pt-textarea"
              rows={6}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description to compare against..."
            />
          </div>
        </div>

        {/* RIGHT: Visual ATS Report (Locked behind Sign in / Sign up for guests) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative' }}>
          {!user && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 20,
                borderRadius: '20px',
                background: 'rgba(255, 255, 255, 0.72)',
                backdropFilter: 'blur(9px)',
                WebkitBackdropFilter: 'blur(9px)',
                border: '1px solid #DCD7CA',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                padding: '48px 24px',
              }}
            >
              <div
                style={{
                  maxWidth: '340px',
                  width: '100%',
                  background: '#151714',
                  color: '#F5F5F0',
                  borderRadius: '20px',
                  padding: '28px 24px',
                  textAlign: 'center',
                  boxShadow: '0 24px 60px rgba(0,0,0,0.28)',
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '14px',
                    background: 'rgba(226, 252, 85, 0.14)',
                    border: '1px solid rgba(226, 252, 85, 0.35)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '14px',
                  }}
                >
                  <Lock size={22} color="#E2FC55" />
                </div>
                <h3 style={{ fontSize: '1.18rem', fontWeight: 700, marginBottom: '6px' }}>
                  Sign in to view your ATS score
                </h3>
                <p style={{ fontSize: '0.84rem', color: '#B6BDB6', lineHeight: 1.5, marginBottom: '18px' }}>
                  Create a free Skye Careers account to unlock your full match breakdown, missing keywords, and save every check.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    style={{
                      width: '100%',
                      padding: '11px 16px',
                      borderRadius: '999px',
                      border: 'none',
                      background: '#E2FC55',
                      color: '#151714',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                    }}
                  >
                    Create Free Account →
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    style={{
                      width: '100%',
                      padding: '10px 16px',
                      borderRadius: '999px',
                      border: '1px solid rgba(255,255,255,0.2)',
                      background: 'transparent',
                      color: '#F5F5F0',
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    Already registered? Sign in
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Overall Score Card */}
          <div
            className="pt-card"
            style={{
              padding: '22px',
              background:
                report.overallScore >= 70
                  ? 'radial-gradient(400px circle at 100% 0%, rgba(226,252,85,0.3), transparent 60%), #FFFFFF'
                  : 'radial-gradient(400px circle at 100% 0%, rgba(229,147,135,0.22), transparent 60%), #FFFFFF',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#525750' }}>
                  <ScanSearch size={15} /> ATS READINESS
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '4px' }}>
                  {report.grade}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em' }}>
                  {report.overallScore}%
                </div>
                <div style={{ fontSize: '0.74rem', color: '#7F847C' }}>Match Score</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {report.metrics.map((m) => (
                <StripedMatchBar
                  key={m.id}
                  label={m.label}
                  score={m.score}
                  tone={m.tone}
                  hint={m.detail}
                />
              ))}
            </div>
          </div>

          {/* Keywords Match / Gap */}
          <div className="pt-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '8px', color: '#365314' }}>
                Matched Keywords ({report.matchedKeywords.length})
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {report.matchedKeywords.length > 0 ? (
                  report.matchedKeywords.map((kw) => (
                    <span
                      key={kw}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '999px',
                        background: '#EEFCD0',
                        border: '1px solid #BFE566',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#2F480E',
                      }}
                    >
                      ✓ {kw}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.82rem', color: '#7F847C' }}>No keyword matches found yet.</span>
                )}
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '8px', color: '#991B1B' }}>
                Missing Keywords ({report.missingKeywords.length})
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {report.missingKeywords.length > 0 ? (
                  report.missingKeywords.map((kw) => (
                    <span
                      key={kw}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '999px',
                        background: '#FFF4F2',
                        border: '1px solid #F2B5AC',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#991B1B',
                      }}
                    >
                      + {kw}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.82rem', color: '#4D7C0F', fontWeight: 600 }}>All detected keywords covered!</span>
                )}
              </div>
            </div>
          </div>

          {/* Section Audit + Actionable Recommendations */}
          <div className="pt-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '0.94rem', fontWeight: 700 }}>Section & Formatting Audit</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px' }}>
              {report.sections.map((s) => (
                <div
                  key={s.name}
                  className="pt-card-soft"
                  style={{
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  {s.present ? (
                    <CheckCircle2 size={15} color="#65A30D" />
                  ) : (
                    <AlertCircle size={15} color="#DC5C4F" />
                  )}
                  <span>{s.name}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid #EFECE3', paddingTop: '12px' }}>
              <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '8px' }}>Action Plan</h4>
              <ul style={{ margin: '0 0 0 18px', fontSize: '0.84rem', color: '#525750', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {report.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>

            <Link
              href={`/resume?targetTitle=${encodeURIComponent(targetTitle)}&jd=${encodeURIComponent(jobDescription.slice(0, 1200))}`}
              className="pt-btn-dark"
              style={{ width: '100%' }}
            >
              Fix Missing Keywords in Resume Studio <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}

export default function AtsPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F2F1EB' }} />}>
      <AtsCheckerContent />
    </Suspense>
  );
}
