'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  User,
  FileText,
  ScanSearch,
  Flame,
  Send,
  Briefcase,
  GraduationCap,
  Bookmark,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  Code2,
} from 'lucide-react';
import PortalShell from '@/components/portal/PortalShell';
import StripedMatchBar from '@/components/portal/StripedMatchBar';
import { useAuth } from '@/components/authentations';
import {
  getJourneyFlags,
  loadApplications,
  loadProfile,
  loadResumes,
  saveProfile,
} from '@/lib/career-client';
import { computeProfileMatchBreakdown } from '@/lib/ats-engine';
import { createEmptyProfile, createSampleProfile, type UserProfile } from '@/lib/career-types';

export default function JourneyPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>(createEmptyProfile());
  const [resumeCount, setResumeCount] = useState(0);
  const [appCount, setAppCount] = useState(0);
  const [flags, setFlags] = useState<{ visitedAts?: boolean; visitedDiscover?: boolean }>({});
  const [seededToast, setSeededToast] = useState(false);

  useEffect(() => {
    const isAuth = Boolean(user);
    Promise.all([
      loadProfile(isAuth, user ? { name: user.name, email: user.email, phone: user.mobile } : undefined),
      loadResumes(isAuth),
      loadApplications(isAuth),
    ]).then(([p, r, a]) => {
      setProfile(p.profile);
      setResumeCount(r.resumes.length);
      setAppCount(a.applications.length);
    });
    setFlags(getJourneyFlags());
  }, [user]);

  const breakdown = computeProfileMatchBreakdown(
    profile,
    resumeCount,
    appCount,
    Boolean(flags.visitedAts),
    Boolean(flags.visitedDiscover)
  );

  const handleLoadSample = async () => {
    const sample = createSampleProfile(user?.id || 'guest');
    const res = await saveProfile(sample, Boolean(user));
    setProfile(res.profile);
    setSeededToast(true);
    setTimeout(() => setSeededToast(false), 3000);
  };

  const journeyCards = [
    {
      step: '01',
      title: 'Build Your Job Profile',
      desc: 'Add personal details, education, work experience, skills, and your salary & remote objective.',
      href: '/profile',
      cta: breakdown.completedSteps.profile ? 'Edit Profile' : 'Set Up Profile',
      icon: User,
      done: breakdown.completedSteps.profile,
      accent: '#E2FC55',
    },
    {
      step: '02',
      title: 'Create & Store Resumes',
      desc: 'Pick from 3 ATS-friendly templates (with more coming soon) OR write raw LaTeX like Overleaf with live PDF preview.',
      href: '/resume',
      cta: resumeCount > 0 ? `${resumeCount} Stored` : 'Open Studio',
      icon: FileText,
      done: breakdown.completedSteps.resume,
      accent: '#9BE15D',
    },
    {
      step: '03',
      title: 'Run ATS Checker',
      desc: 'Compare your resume against any job description. Spot missing keywords, quantify impact, and tailor in one click.',
      href: '/ats',
      cta: 'Check ATS Score',
      icon: ScanSearch,
      done: breakdown.completedSteps.ats,
      accent: '#E2FC55',
    },
    {
      step: '04',
      title: 'Swipe, Flip & Match',
      desc: 'Experience mobile-style job discovery: swipe right to quick apply, flip the card to read full JD & match rate.',
      href: '/discover',
      cta: 'Start Swiping',
      icon: Flame,
      done: breakdown.completedSteps.discover,
      accent: '#86EFAC',
    },
    {
      step: '05',
      title: 'Apply & Track Progress',
      desc: 'Submit with your default or tailored resume and track every role from Applied → Interview → Offer.',
      href: '/applications',
      cta: appCount > 0 ? `${appCount} Tracked` : 'View Tracker',
      icon: Send,
      done: breakdown.completedSteps.applied,
      accent: '#E2FC55',
    },
  ];

  const exploreLinks = [
    { href: '/jobs', label: 'Explore Live Jobs', sub: 'Browse full database & filters', icon: Briefcase },
    { href: '/internships', label: 'Internship Cohorts', sub: 'Dedicated student tracks', icon: GraduationCap },
    { href: '/saved-jobs', label: 'Saved Bookmarks', sub: 'Revisit shortlisted listings', icon: Bookmark },
    { href: '/resume?mode=latex', label: 'LaTeX Resume Maker', sub: 'Overleaf-style live editor', icon: Code2 },
  ];

  const doneSteps = Object.values(breakdown.completedSteps).filter(Boolean).length;

  return (
    <PortalShell
      pageTitle="Your Career Journey"
      pageSubtitle="Go from blank slate to tailored, ATS-ready applications in five interactive steps."
      headerActions={
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={handleLoadSample} className="pt-pill-tab">
            <Sparkles size={15} />
            {seededToast ? 'Sample Loaded!' : 'Try With Sample Profile'}
          </button>
          <Link href="/discover" className="pt-btn-lime">
            <Flame size={15} /> Launch Swipe Deck
          </Link>
        </div>
      }
    >
      {/* Hero Summary Card */}
      <div
        className="pt-card"
        style={{
          padding: '26px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
          alignItems: 'center',
          background:
            'radial-gradient(500px circle at 100% 0%, rgba(226,252,85,0.28), transparent 60%), #FFFFFF',
        }}
      >
        <div>
          <span
            className="sig-mono"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.74rem',
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: '999px',
              background: '#151714',
              color: '#E2FC55',
              marginBottom: '12px',
            }}
          >
            {doneSteps}/5 MILESTONES COMPLETE
          </span>
          <h2
            className="sig-editorial"
            style={{
              fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
              lineHeight: 1.12,
              fontWeight: 500,
              letterSpacing: '-0.02em',
              color: '#151714',
            }}
          >
            Everything you need to <em>land the role</em>, in one loop.
          </h2>
          <p style={{ fontSize: '0.94rem', color: '#525750', marginTop: '10px', maxWidth: '520px' }}>
            Build your reusable profile once, generate tailored PDF or LaTeX resumes for each role, verify your ATS score, swipe through live matches, and track every application.
          </p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '18px', flexWrap: 'wrap' }}>
            <Link href="/profile" className="pt-btn-dark">
              Start Step 1: Profile <ArrowUpRight size={15} />
            </Link>
            <Link href="/resume" className="pt-btn-lime">
              Open Resume Studio
            </Link>
          </div>
        </div>

        <div
          className="pt-card-soft"
          style={{
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            background: '#FAFAF7',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>Profile Readiness</span>
            <span style={{ fontSize: '1.9rem', fontWeight: 700, lineHeight: 1 }}>
              {breakdown.overall}%
            </span>
          </div>
          {breakdown.bars.slice(0, 4).map((bar) => (
            <StripedMatchBar
              key={bar.label}
              label={bar.label}
              score={bar.score}
              tone={bar.tone}
              hint={bar.hint}
            />
          ))}
        </div>
      </div>

      {/* 5-Step Journey Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '14px',
        }}
      >
        {journeyCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.step}
              href={card.href}
              className="pt-card"
              style={{
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
                transition: 'transform 0.16s ease, border-color 0.16s ease',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '14px',
                      background: card.done ? '#E2FC55' : '#F2F1EB',
                      color: '#151714',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={18} />
                  </span>
                  {card.done ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: '#4D7C0F',
                      }}
                    >
                      <CheckCircle2 size={14} /> Done
                    </span>
                  ) : (
                    <span className="sig-mono" style={{ fontSize: '0.78rem', color: '#7F847C', fontWeight: 700 }}>
                      STEP {card.step}
                    </span>
                  )}
                </div>

                <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#151714' }}>
                  {card.title}
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#525750', marginTop: '6px', lineHeight: 1.5 }}>
                  {card.desc}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '10px',
                  borderTop: '1px solid #ECEBE4',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                }}
              >
                <span>{card.cta}</span>
                <ArrowUpRight size={15} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Explore the Rest of Skye Careers */}
      <div className="pt-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Explore the Full Platform</h3>
          <span style={{ fontSize: '0.82rem', color: '#7F847C' }}>
            Classic pages + new interactive studio
          </span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '10px',
          }}
        >
          {exploreLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="pt-card-soft"
                style={{
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <span
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '12px',
                    background: '#FFFFFF',
                    border: '1px solid #E4E3DC',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={16} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#151714' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#7F847C' }}>{item.sub}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </PortalShell>
  );
}
