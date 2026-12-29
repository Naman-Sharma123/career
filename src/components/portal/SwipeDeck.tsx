'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  X,
  Zap,
  RotateCw,
  MapPin,
  Clock,
  ArrowUpRight,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Home,
  Briefcase,
  FileText,
  User,
  Flame,
  ExternalLink,
  Search,
  Bell,
} from 'lucide-react';
import { useAuth } from '@/components/authentations';
import QuickApplyModal, { type QuickApplyJob } from '@/components/portal/QuickApplyModal';
import {
  loadApplications,
  loadProfile,
  loadResumes,
  setJourneyFlag,
  submitApplication,
  trackJobApplyClick,
} from '@/lib/career-client';
import { computeQuickJobMatch } from '@/lib/ats-engine';
import { createEmptyProfile, type StoredResume, type UserProfile } from '@/lib/career-types';
import { AVATAR_EVENT_NAME, DEFAULT_AVATAR_URL, getStoredAvatarUrl } from '@/lib/avatars';
import { fetchLiveJobs } from '@/lib/api';
import type { JobListing } from '@/data/listingsData';
import './portal.css';

const FILTER_CHIPS = [
  { id: 'All', label: 'All Jobs' },
  { id: 'Remote', label: 'Remote' },
  { id: 'Engineering & Tech', label: 'Engineering' },
  { id: 'AI & Data Science', label: 'AI & Data' },
  { id: 'Product & Design', label: 'Design' },
];

const FALLBACK_JOBS: JobListing[] = [
  {
    id: 'demo-google-ux',
    title: 'UI/UX Designer',
    company: 'Google',
    companyInitials: 'G',
    logoColor: 'linear-gradient(135deg, #4285F4 0%, #34A853 100%)',
    category: 'Product & Design',
    location: 'New York, USA',
    workMode: 'Hybrid',
    experience: 'Mid Level (2-4 yrs)',
    salary: '$120K – $200K',
    salaryMin: 120000,
    skills: ['Figma', 'Design Systems', 'Prototyping', 'UI/UX', 'Accessibility'],
    postedDate: 'Today',
    applicants: 42,
    featured: true,
    urgentlyHiring: true,
    description:
      'Design intuitive, high-craft product surfaces used by millions worldwide. Partner closely with engineers and product managers from research through launch.',
    responsibilities: ['Lead end-to-end UX flows', 'Evolve shared component tokens'],
    requirements: ['Portfolio demonstrating systems thinking', 'Figma proficiency'],
    perks: ['Flexible hybrid schedule', 'Health & wellness stipend'],
  },
  {
    id: 'demo-vercel-fe',
    title: 'Senior Frontend Engineer',
    company: 'Vercel',
    companyInitials: 'V',
    logoColor: 'linear-gradient(135deg, #111111 0%, #374151 100%)',
    category: 'Engineering & Tech',
    location: 'Remote, Global',
    workMode: 'Remote',
    experience: 'Senior (5+ yrs)',
    salary: '$165K – $220K',
    salaryMin: 165000,
    skills: ['TypeScript', 'React', 'Next.js', 'Tailwind', 'Performance'],
    postedDate: 'Today',
    applicants: 31,
    featured: true,
    urgentlyHiring: true,
    description:
      'Help build the fastest developer platform on the web. Own dashboard architecture, streaming interfaces, and edge-first interactions in Next.js and React.',
    responsibilities: ['Architect scalable React UIs', 'Drive Core Web Vitals'],
    requirements: ['Strong TypeScript & Next.js depth'],
    perks: ['100% remote', 'Equity & home office budget'],
  },
  {
    id: 'demo-stripe-fs',
    title: 'Full-Stack Software Engineer',
    company: 'Stripe',
    companyInitials: 'ST',
    logoColor: 'linear-gradient(135deg, #635BFF 0%, #4338CA 100%)',
    category: 'Engineering & Tech',
    location: 'Bengaluru / Remote',
    workMode: 'Remote',
    experience: 'Mid Level (2-4 yrs)',
    salary: '₹28 – 42 LPA',
    salaryMin: 2800000,
    skills: ['TypeScript', 'Node.js', 'PostgreSQL', 'React', 'REST APIs'],
    postedDate: 'Yesterday',
    applicants: 29,
    featured: true,
    urgentlyHiring: false,
    description:
      'Build reliable financial infrastructure powering internet businesses globally. Work across React UIs, API design, and high-throughput PostgreSQL pipelines.',
    responsibilities: ['Ship resilient API endpoints', 'Improve developer docs & dashboards'],
    requirements: ['Experience with distributed web apps'],
    perks: ['Competitive equity', 'Learning budget'],
  },
];

function SwipeCardItem({
  job,
  profile,
  isTop,
  isFlipped,
  onToggleFlip,
  onSwipe,
  onOpenQuickApply,
  onSave,
  isSaved,
  stackIndex,
}: {
  job: JobListing;
  profile: UserProfile;
  isTop: boolean;
  isFlipped: boolean;
  onToggleFlip: () => void;
  onSwipe: (dir: 'left' | 'right') => void;
  onOpenQuickApply: (job: QuickApplyJob) => void;
  onSave: () => void;
  isSaved: boolean;
  stackIndex: number;
}) {
  const { user: cardUser, openAuthModal: openCardAuth } = useAuth();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const applyOpacity = useTransform(x, [30, 120], [0, 1]);
  const skipOpacity = useTransform(x, [-120, -30], [1, 0]);
  const match = computeQuickJobMatch(profile, job);

  const scale = 1 - stackIndex * 0.045;
  const yOffset = stackIndex * 14;
  const opacity = stackIndex > 2 ? 0 : 1 - stackIndex * 0.14;

  const quickJob: QuickApplyJob = {
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    salary: job.salary,
    workMode: job.workMode,
    sourceUrl: job.sourceUrl,
    resolvedUrl: job.resolvedUrl,
    atsProvider: job.atsProvider,
    description: job.description,
    matchScore: match.score,
  };

  return (
    <motion.div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 30 - stackIndex,
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        scale,
        y: yOffset,
        opacity,
        cursor: isTop && !isFlipped ? 'grab' : 'default',
        touchAction: isTop && !isFlipped ? 'none' : 'pan-y',
        willChange: 'transform, opacity',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
      drag={isTop && !isFlipped ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.65}
      dragMomentum={false}
      onDragEnd={(_, info) => {
        if (info.offset.x > 95 || info.velocity.x > 420) {
          onSwipe('right');
        } else if (info.offset.x < -95 || info.velocity.x < -420) {
          onSwipe('left');
        }
      }}
      initial={false}
      animate={{ scale, opacity, y: yOffset }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.16, ease: 'easeOut' } }}
      transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.8 }}
      whileTap={isTop && !isFlipped ? { cursor: 'grabbing' } : undefined}
    >
      <div className="flip-scene">
        <div className={`flip-inner ${isFlipped && isTop ? 'is-flipped' : ''}`}>
          {/* FRONT FACE (Reference Image 2 crisp white card) */}
          <div
            className="flip-face"
            style={{
              background: '#FFFFFF',
              color: '#141714',
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
              border: '1px solid rgba(255,255,255,0.6)',
            }}
          >
            {/* Swipe Stamp Overlays */}
            {isTop && (
              <>
                <motion.div
                  style={{
                    opacity: applyOpacity,
                    position: 'absolute',
                    top: '22px',
                    left: '22px',
                    padding: '6px 14px',
                    borderRadius: '10px',
                    border: '2.5px solid #4D7C0F',
                    background: 'rgba(226,252,85,0.92)',
                    color: '#141714',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    letterSpacing: '0.08em',
                    transform: 'rotate(-10deg)',
                    pointerEvents: 'none',
                    zIndex: 5,
                  }}
                >
                  QUICK APPLY
                </motion.div>
                <motion.div
                  style={{
                    opacity: skipOpacity,
                    position: 'absolute',
                    top: '22px',
                    right: '22px',
                    padding: '6px 14px',
                    borderRadius: '10px',
                    border: '2.5px solid #B91C1C',
                    background: 'rgba(254,226,226,0.95)',
                    color: '#991B1B',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    letterSpacing: '0.08em',
                    transform: 'rotate(10deg)',
                    pointerEvents: 'none',
                    zIndex: 5,
                  }}
                >
                  SKIP
                </motion.div>
              </>
            )}

            {/* Card Top Row: Logo + Match + Bookmark */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '20px',
                  background: job.logoColor || 'linear-gradient(135deg, #4285F4, #34A853)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.35rem',
                  fontWeight: 800,
                  boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
                }}
              >
                {job.companyInitials || job.company.slice(0, 2).toUpperCase()}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  className="sig-mono"
                  style={{
                    padding: '5px 10px',
                    borderRadius: '999px',
                    background: match.score >= 70 ? '#EEFCD0' : '#F3F4F6',
                    color: match.score >= 70 ? '#365314' : '#374151',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  {match.score}% Match
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSave();
                  }}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    border: '1px solid #E5E7EB',
                    background: isSaved ? '#E2FC55' : '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  aria-label="Bookmark job"
                >
                  <Bookmark size={16} fill={isSaved ? '#141714' : 'none'} color="#141714" />
                </button>
              </div>
            </div>

            {/* Card Center Content */}
            <div style={{ my: 'auto', padding: '16px 0' } as any}>
              <div style={{ fontSize: '0.96rem', fontWeight: 600, color: '#4B5563' }}>
                {job.company}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.84rem', color: '#6B7280', marginTop: '3px' }}>
                <MapPin size={14} /> {job.location}
              </div>

              <h2
                style={{
                  fontSize: 'clamp(1.55rem, 4.5vw, 2rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.03em',
                  lineHeight: 1.12,
                  color: '#111411',
                  marginTop: '14px',
                }}
              >
                {job.title}
              </h2>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginTop: '12px', fontSize: '0.88rem', fontWeight: 600, color: '#1F2937' }}>
                <span>{job.salary}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#4B5563' }}>
                  <Clock size={14} /> {job.workMode}
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '14px' }}>
                {(job.skills || []).slice(0, 4).map((s) => (
                  <span
                    key={s}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: '#F3F4F0',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#374151',
                    }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Card Bottom Row (Reference Image 2: chat/flip icon + black pill CTA) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFlip();
                }}
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  border: '1px solid #E5E7E1',
                  background: '#F6F6F2',
                  color: '#141714',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
                title="Flip for full details"
              >
                <RotateCw size={18} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFlip();
                }}
                style={{
                  flex: 1,
                  height: '48px',
                  borderRadius: '999px',
                  border: 'none',
                  background: '#111411',
                  color: '#FFFFFF',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                See Details <ArrowUpRight size={16} />
              </button>
            </div>
          </div>

          {/* BACK FACE: Full JD + Match Gaps + Quick Apply Options */}
          <div
            className="flip-face flip-back"
            style={{
              background: '#141A15',
              color: '#F4F6F2',
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
              border: '1px solid rgba(156, 240, 90, 0.35)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
              <div>
                <div className="sig-mono" style={{ fontSize: '0.72rem', color: '#9CF05A', fontWeight: 700 }}>
                  {job.company.toUpperCase()} · {match.score}% MATCH
                </div>
                <h3 style={{ fontSize: '1.22rem', fontWeight: 700, marginTop: '2px', lineHeight: 1.2 }}>
                  {job.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFlip();
                }}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid rgba(255,255,255,0.18)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
                aria-label="Flip back"
              >
                <RotateCw size={15} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', margin: '12px 0', paddingRight: '4px' }}>
              <p style={{ fontSize: '0.84rem', color: '#C7D1C6', lineHeight: 1.55 }}>
                {job.description.slice(0, 420)}
                {job.description.length > 420 ? '...' : ''}
              </p>

              {match.matched.length > 0 && (
                <div style={{ marginTop: '12px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#9CF05A', marginBottom: '5px' }}>
                    YOUR MATCHED SKILLS
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {match.matched.map((s) => (
                      <span
                        key={s}
                        style={{
                          padding: '3px 9px',
                          borderRadius: '999px',
                          background: 'rgba(156,240,90,0.18)',
                          color: '#C7FA96',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                        }}
                      >
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {match.missing.length > 0 && (
                <div style={{ marginTop: '10px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#FCA5A5', marginBottom: '5px' }}>
                    ADD TO TAILORED RESUME
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {match.missing.map((s) => (
                      <span
                        key={s}
                        style={{
                          padding: '3px 9px',
                          borderRadius: '999px',
                          background: 'rgba(239,68,68,0.16)',
                          color: '#FECACA',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                        }}
                      >
                        + {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenQuickApply(quickJob);
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '999px',
                  border: 'none',
                  background: '#E2FC55',
                  color: '#111411',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <Zap size={16} fill="#111411" /> Quick Apply Now
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <Link
                  href={`/resume?targetTitle=${encodeURIComponent(job.title)}&company=${encodeURIComponent(job.company)}&jd=${encodeURIComponent(job.description.slice(0, 1000))}`}
                  style={{
                    padding: '9px',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#FFFFFF',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                  }}
                >
                  <Sparkles size={13} /> Tailor Resume
                </Link>
                <a
                  href={job.resolvedUrl || job.sourceUrl || `/api/jobs/${encodeURIComponent(job.id)}/apply`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!cardUser) {
                      e.preventDefault();
                      openCardAuth('login');
                      return;
                    }
                    trackJobApplyClick({
                      jobId: job.id,
                      jobTitle: job.title,
                      company: job.company,
                      location: job.location,
                      salary: job.salary,
                      workMode: job.workMode,
                      sourceUrl: job.sourceUrl,
                      applyUrl: job.resolvedUrl || job.sourceUrl || `/api/jobs/${encodeURIComponent(job.id)}/apply`,
                      atsProvider: job.atsProvider || 'Direct',
                      applyType: 'external_site',
                      sourcePage: 'swipe-discover',
                    }).catch(() => {});
                  }}
                  style={{
                    padding: '9px',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#FFFFFF',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                  }}
                >
                  ATS Site <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function SwipeDeck() {
  const router = useRouter();
  const { user, loading: authLoading, isJobSaved, toggleSaveJob, openAuthModal } = useAuth();
  const [profile, setProfile] = useState<UserProfile>(createEmptyProfile());
  const [resumes, setResumes] = useState<StoredResume[]>([]);
  const [jobs, setJobs] = useState<JobListing[]>(FALLBACK_JOBS);
  const [filter, setFilter] = useState('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [appliedCount, setAppliedCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [toast, setToast] = useState('');
  const [modalJob, setModalJob] = useState<QuickApplyJob | null>(null);
  const [oneTapMode, setOneTapMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState(DEFAULT_AVATAR_URL);

  useEffect(() => {
    setAvatarUrl(getStoredAvatarUrl());
    const onAvatarChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setAvatarUrl(detail);
    };
    window.addEventListener(AVATAR_EVENT_NAME, onAvatarChange);
    return () => window.removeEventListener(AVATAR_EVENT_NAME, onAvatarChange);
  }, []);

  useEffect(() => {
    setJourneyFlag('visitedDiscover', true);
    const isAuth = Boolean(user);
    Promise.all([
      loadProfile(isAuth, user ? { name: user.name, email: user.email, phone: user.mobile } : undefined),
      loadResumes(isAuth),
      loadApplications(isAuth),
    ]).then(([p, r, a]) => {
      setProfile(p.profile);
      setResumes(r.resumes);
      setAppliedCount(a.applications.length);
    });
  }, [user]);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchLiveJobs({
        search: searchText.trim() || undefined,
        category: filter !== 'All' && filter !== 'Remote' ? filter : undefined,
        workMode: filter === 'Remote' ? 'Remote' : undefined,
        limit: 30,
      });
      if (res.jobs && res.jobs.length > 0) {
        setJobs(res.jobs);
      } else {
        setJobs(FALLBACK_JOBS);
      }
      setIndex(0);
      setFlipped(false);
    } catch {
      setJobs(FALLBACK_JOBS);
    } finally {
      setLoading(false);
    }
  }, [filter, searchText]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const visibleJobs = jobs.slice(index, index + 4);
  const currentJob = visibleJobs[0];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleSwipe = useCallback(
    async (dir: 'left' | 'right') => {
      if (!currentJob) return;
      setFlipped(false);

      if (dir === 'left') {
        setSkippedCount((c) => c + 1);
        setIndex((i) => i + 1);
        showToast('Skipped');
        return;
      }

      // Right swipe -> Quick Apply!
      const match = computeQuickJobMatch(profile, currentJob);
      const quickJob: QuickApplyJob = {
        id: currentJob.id,
        title: currentJob.title,
        company: currentJob.company,
        location: currentJob.location,
        salary: currentJob.salary,
        workMode: currentJob.workMode,
        sourceUrl: currentJob.sourceUrl,
        resolvedUrl: currentJob.resolvedUrl,
        atsProvider: currentJob.atsProvider,
        description: currentJob.description,
        matchScore: match.score,
      };

      if (oneTapMode) {
        if (!user) {
          openAuthModal('login');
          return;
        }
        const defaultRes = resumes.find((r) => r.isDefault) || resumes[0];
        await submitApplication(
          {
            jobId: quickJob.id,
            jobTitle: quickJob.title,
            company: quickJob.company,
            location: quickJob.location,
            salary: quickJob.salary,
            workMode: quickJob.workMode,
            sourceUrl: quickJob.sourceUrl,
            applyUrl: quickJob.resolvedUrl || quickJob.sourceUrl,
            atsProvider: quickJob.atsProvider || 'Direct',
            resumeId: defaultRes?.id,
            resumeTitle: defaultRes?.title,
            status: 'applied',
            matchScore: match.score,
            applyMethod: 'quick-apply',
          },
          Boolean(user)
        );
        trackJobApplyClick({
          jobId: quickJob.id,
          jobTitle: quickJob.title,
          company: quickJob.company,
          location: quickJob.location,
          salary: quickJob.salary,
          workMode: quickJob.workMode,
          sourceUrl: quickJob.sourceUrl,
          applyUrl: quickJob.resolvedUrl || quickJob.sourceUrl,
          atsProvider: quickJob.atsProvider || 'Direct',
          resumeId: defaultRes?.id,
          resumeTitle: defaultRes?.title,
          matchScore: match.score,
          applyType: 'quick_apply',
          sourcePage: 'swipe-discover-onetap',
        }).catch(() => {});
        setAppliedCount((c) => c + 1);
        setIndex((i) => i + 1);
        showToast(`⚡ Quick Applied to ${currentJob.company}!`);
      } else {
        setModalJob(quickJob);
      }
    },
    [currentJob, oneTapMode, profile, resumes, user]
  );

  // Keyboard shortcuts for desktop users
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modalJob || searchOpen) return;
      if (e.key === 'ArrowLeft') handleSwipe('left');
      if (e.key === 'ArrowRight') handleSwipe('right');
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        setFlipped((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSwipe, modalJob, searchOpen]);

  const firstName = (profile.fullName || user?.name || 'Explorer').split(' ')[0];

  if (authLoading) {
    return (
      <div className="swipe-stage" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E8ECE6' }}>
        Loading your swipe deck...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="swipe-stage" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div
          style={{
            maxWidth: '400px',
            width: '100%',
            background: '#141716',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '24px',
            padding: '32px 24px',
            textAlign: 'center',
            color: '#F5F5F0',
          }}
        >
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              background: 'rgba(226, 252, 85, 0.14)',
              border: '1px solid rgba(226, 252, 85, 0.35)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '14px',
            }}
          >
            <Flame size={24} color="#E2FC55" />
          </div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px' }}>
            Sign in to use Quick Swipe
          </h2>
          <p style={{ fontSize: '0.86rem', color: '#9CA69B', lineHeight: 1.5, marginBottom: '20px' }}>
            Create a free account to swipe through live jobs, quick apply, and keep every application saved permanently.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '999px',
                border: 'none',
                background: '#E2FC55',
                color: '#151714',
                fontWeight: 700,
                fontSize: '0.9rem',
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
                padding: '11px',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.18)',
                background: 'transparent',
                color: '#F5F5F0',
                fontWeight: 600,
                fontSize: '0.86rem',
                cursor: 'pointer',
              }}
            >
              Sign in
            </button>
            <Link href="/" style={{ marginTop: '6px', fontSize: '0.8rem', color: '#9CA69B', textDecoration: 'underline' }}>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="swipe-stage">
      <div className="swipe-inner">
        {/* Top Greeting Bar with Back Button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && window.history.length > 1) {
                  router.back();
                } else {
                  router.push('/');
                }
              }}
              aria-label="Go back"
              title="Back"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.16)',
                background: 'rgba(255,255,255,0.08)',
                color: '#F4F6F2',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <ArrowLeft size={16} />
            </button>
            <Link href="/profile" style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <img
                src={profile.avatarUrl || avatarUrl}
                alt={firstName}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #9CF05A',
                  display: 'block',
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.68rem', color: '#9CA69B', lineHeight: 1.1 }}>Ready to apply</div>
                <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#F4F6F2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {firstName}
                </div>
              </div>
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setOneTapMode((v) => !v)}
              style={{
                padding: '7px 11px',
                borderRadius: '999px',
                border: '1px solid',
                borderColor: oneTapMode ? '#9CF05A' : 'rgba(255,255,255,0.16)',
                background: oneTapMode ? 'rgba(156,240,90,0.2)' : 'rgba(255,255,255,0.06)',
                color: oneTapMode ? '#C7FA96' : '#E5E7EB',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
              title="Toggle 1-tap instant apply on right swipe"
            >
              <Zap size={12} /> 1-Tap {oneTapMode ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.06)',
                color: '#F4F6F2',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              aria-label="Search roles"
            >
              <Search size={16} />
            </button>
            <Link
              href="/applications"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.06)',
                color: '#F4F6F2',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
              title="View applications"
            >
              <Bell size={16} />
              {appliedCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    background: '#9CF05A',
                    color: '#0B120B',
                    fontSize: '0.62rem',
                    fontWeight: 800,
                    padding: '1px 5px',
                    borderRadius: '999px',
                  }}
                >
                  {appliedCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Editorial Headline (Reference Image 2) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '8px' }}>
          <h1
            style={{
              fontSize: 'clamp(1.75rem, 6vw, 2.2rem)',
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: '-0.025em',
              color: '#F4F6F2',
            }}
          >
            Let&apos;s Find The
            <br />
            Right <em className="sig-editorial" style={{ fontWeight: 400, color: '#E8FDE0' }}>Job For You</em>
          </h1>
          <span className="sig-mono" style={{ fontSize: '0.72rem', color: '#9CA69B', paddingBottom: '6px' }}>
            {appliedCount} applied · {skippedCount} skipped
          </span>
        </div>

        {searchOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadJobs();
            }}
            style={{ display: 'flex', gap: '8px' }}
          >
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search title, company, or skill..."
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.18)',
                background: 'rgba(255,255,255,0.08)',
                color: '#FFFFFF',
                fontSize: '0.86rem',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '10px 16px',
                borderRadius: '999px',
                border: 'none',
                background: '#9CF05A',
                color: '#0B120B',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Go
            </button>
          </form>
        )}

        {/* Filter Pills (Reference Image 2) */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '4px',
            scrollbarWidth: 'none',
          }}
        >
          {FILTER_CHIPS.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: active ? '#86EFAC' : 'rgba(255,255,255,0.14)',
                  background: active
                    ? 'linear-gradient(135deg, #9CF05A 0%, #34D366 100%)'
                    : 'rgba(255,255,255,0.06)',
                  color: active ? '#0B120B' : '#DCE3DA',
                  fontSize: '0.82rem',
                  fontWeight: active ? 700 : 500,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Toast Feedback */}
        {toast && (
          <div
            style={{
              textAlign: 'center',
              fontSize: '0.82rem',
              fontWeight: 700,
              color: '#0B120B',
              background: '#E2FC55',
              padding: '7px 14px',
              borderRadius: '999px',
              width: 'fit-content',
              margin: '0 auto',
            }}
          >
            {toast}
          </div>
        )}

        {/* Stacked Swipeable / Flippable Card Deck (Flex-sized to never overlap nav or scroll!) */}
        <div style={{ position: 'relative', flex: '1 1 auto', minHeight: '300px', maxHeight: '420px', width: '100%' }}>
          {loading ? (
            <div
              style={{
                height: '100%',
                borderRadius: '28px',
                background: 'rgba(255,255,255,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#C7D1C6',
                fontSize: '0.9rem',
              }}
            >
              Loading tailored roles...
            </div>
          ) : visibleJobs.length === 0 ? (
            <div
              style={{
                height: '100%',
                borderRadius: '28px',
                background: '#FFFFFF',
                color: '#141714',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '28px',
                textAlign: 'center',
                gap: '12px',
              }}
            >
              <CheckCircle2 size={40} color="#4D7C0F" />
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>You reviewed the deck!</h2>
              <p style={{ fontSize: '0.88rem', color: '#525750' }}>
                Check your Applications tracker or reload the deck for more roles.
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={() => setIndex(0)}
                  className="pt-btn-dark"
                >
                  <RefreshCw size={15} /> Restart Deck
                </button>
                <Link href="/applications" className="pt-btn-lime">
                  View Applications
                </Link>
              </div>
            </div>
          ) : (
            <AnimatePresence>
              {[...visibleJobs].reverse().map((job, revIdx) => {
                const stackIndex = visibleJobs.length - 1 - revIdx;
                const isTop = stackIndex === 0;
                return (
                  <SwipeCardItem
                    key={job.id}
                    job={job}
                    profile={profile}
                    isTop={isTop}
                    isFlipped={flipped && isTop}
                    onToggleFlip={() => setFlipped((v) => !v)}
                    onSwipe={handleSwipe}
                    onOpenQuickApply={(j) => {
                      if (!user) {
                        openAuthModal('login');
                        return;
                      }
                      setModalJob(j);
                    }}
                    onSave={() => {
                      if (!user) {
                        openAuthModal('login');
                        return;
                      }
                      toggleSaveJob(job.id);
                      showToast(isJobSaved(job.id) ? 'Removed bookmark' : 'Saved job!');
                    }}
                    isSaved={isJobSaved(job.id)}
                    stackIndex={stackIndex}
                  />
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {/* Action Controls Below Card */}
        {currentJob && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '18px', flexShrink: 0, paddingTop: '6px' }}>
            <button
              type="button"
              onClick={() => handleSwipe('left')}
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.16)',
                background: 'rgba(255,255,255,0.08)',
                color: '#FCA5A5',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              aria-label="Skip job"
              title="Skip (←)"
            >
              <X size={24} />
            </button>

            <button
              type="button"
              onClick={() => setFlipped((v) => !v)}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.16)',
                background: 'rgba(255,255,255,0.08)',
                color: '#E5E7EB',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              aria-label="Flip card"
              title="Flip (Space)"
            >
              <RotateCw size={18} />
            </button>

            <button
              type="button"
              onClick={() => handleSwipe('right')}
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '50%',
                border: 'none',
                background: 'linear-gradient(135deg, #E2FC55 0%, #4ADE80 100%)',
                color: '#0B120B',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 10px 28px rgba(156, 240, 90, 0.35)',
              }}
              aria-label="Quick apply"
              title="Quick Apply (→)"
            >
              <Zap size={26} fill="#0B120B" />
            </button>
          </div>
        )}

      </div>

      {/* Floating Bottom Pill Nav (Reference Image 2) */}
      <nav className="swipe-pill-nav" aria-label="Swipe Navigation">
        <Link href="/" className="swipe-pill-link" title="Home">
          <Home size={19} />
        </Link>
        <Link href="/discover" className="swipe-pill-link active" title="Swipe">
          <Flame size={19} />
        </Link>
        <Link href="/resume" className="swipe-pill-link" title="Resume Studio">
          <FileText size={19} />
        </Link>
        <Link href="/applications" className="swipe-pill-link" title="Applications">
          <Briefcase size={19} />
        </Link>
        <Link href="/profile" className="swipe-pill-link" title="Profile">
          <User size={19} />
        </Link>
      </nav>

      {/* Quick Apply Modal */}
      <QuickApplyModal
        job={modalJob}
        resumes={resumes}
        isAuthenticated={Boolean(user)}
        sourcePage="swipe-discover"
        onClose={() => setModalJob(null)}
        onApplied={() => {
          setAppliedCount((c) => c + 1);
          setIndex((i) => i + 1);
          setModalJob(null);
          showToast('Application submitted!');
        }}
      />
    </div>
  );
}
