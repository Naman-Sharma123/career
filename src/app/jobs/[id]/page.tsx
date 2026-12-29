'use client';

import React, { useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Bookmark,
  Share2,
  MapPin,
  Briefcase,
  Calendar,
  ExternalLink,
  CheckCircle2,
  X,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import QuickApplyModal, { type QuickApplyJob } from '@/components/portal/QuickApplyModal';
import type { JobListing } from '@/data/listingsData';
import { fetchLiveJobById, fetchLiveJobs, getCachedJobById, getCachedJobs, resolveJobApplyUrl } from '@/lib/api';
import { loadResumes, trackJobApplyClick } from '@/lib/career-client';
import type { StoredResume } from '@/lib/career-types';
import { useAuth } from '@/components/authentations';

type RedirectStep = 'confirm' | 'redirecting' | 'success';

function RedirectModal({ job, onClose }: { job: JobListing; onClose: () => void }) {
  const [step, setStep] = useState<RedirectStep>('confirm');
  const [resolvedTarget, setResolvedTarget] = useState<string>(
    job.resolvedUrl || job.sourceUrl || `/api/jobs/${job.id}/apply`
  );
  const [atsProvider, setAtsProvider] = useState<string>(job.atsProvider || 'Direct');

  useEffect(() => {
    let mounted = true;
    if (!job.resolvedUrl) {
      resolveJobApplyUrl(job.id).then((res) => {
        if (mounted && res?.resolvedUrl) {
          setResolvedTarget(res.resolvedUrl);
          setAtsProvider(res.atsProvider);
        }
      });
    }
    return () => {
      mounted = false;
    };
  }, [job.id, job.resolvedUrl]);

  const externalUrl = resolvedTarget;

  const handleContinue = useCallback(() => {
    setStep('redirecting');
    setTimeout(() => {
      window.open(`/api/jobs/${encodeURIComponent(job.id)}/apply`, '_blank', 'noopener,noreferrer');
      setStep('success');
    }, 800);
  }, [job.id]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && step !== 'redirecting') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose, step]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(11, 13, 14, 0.6)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && step !== 'redirecting') onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7E1',
          borderRadius: '16px',
          boxShadow: '0 24px 64px rgba(23,27,24,0.22)',
          padding: '28px',
          position: 'relative',
          color: '#171B18',
        }}
      >
        {step !== 'redirecting' && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              border: '1px solid #E5E7E1',
              backgroundColor: '#FAFAF7',
              color: '#555E57',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={15} />
          </button>
        )}

        {step === 'confirm' && (
          <>
            <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600, textTransform: 'uppercase' }}>
              Direct Application · {atsProvider}
            </span>
            <h3 className="sig-display" style={{ fontSize: '1.3rem', fontWeight: 700, marginTop: '4px', marginBottom: '8px', color: '#171B18' }}>
              Continue to {job.company}
            </h3>
            <p style={{ fontSize: '0.94rem', color: '#555E57', lineHeight: 1.6, marginBottom: '18px' }}>
              You will be redirected to the employer&apos;s official application page in a new tab.
            </p>

            <div
              style={{
                backgroundColor: '#FAFAF7',
                border: '1px solid #E5E7E1',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#171B18' }}>{job.company}</div>
                <div className="sig-mono" style={{ fontSize: '0.76rem', color: '#555E57', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {externalUrl}
                </div>
              </div>
              <ExternalLink size={15} color="#171B18" style={{ flexShrink: 0 }} />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={onClose}
                className="sig-btn-secondary"
                style={{ flex: 1, padding: '11px', fontSize: '0.9rem' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleContinue}
                className="sig-btn-primary"
                style={{ flex: 1, padding: '11px', fontSize: '0.9rem' }}
              >
                Continue →
              </button>
            </div>
          </>
        )}

        {step === 'redirecting' && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                border: '2.5px solid #EAECE7',
                borderTopColor: '#171B18',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
                margin: '0 auto 14px',
              }}
            />
            <div style={{ fontWeight: 700, marginBottom: '4px', color: '#171B18' }}>Opening application...</div>
            <div style={{ fontSize: '0.88rem', color: '#555E57' }}>Redirecting to {job.company}</div>
          </div>
        )}

        {step === 'success' && (
          <div style={{ textAlign: 'center', padding: '14px 0' }}>
            <CheckCircle2 size={34} color="#15803D" style={{ margin: '0 auto 10px' }} />
            <div className="sig-display" style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px', color: '#171B18' }}>
              Application tab opened
            </div>
            <p style={{ fontSize: '0.9rem', color: '#555E57', marginBottom: '18px' }}>
              If the tab was blocked,{' '}
              <a href={externalUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#171B18', fontWeight: 700, textDecoration: 'underline' }}>
                click here to open it
              </a>
              .
            </p>
            <button
              type="button"
              onClick={onClose}
              className="sig-btn-primary"
              style={{ padding: '10px 20px', fontSize: '0.9rem' }}
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { user, isJobSaved, toggleSaveJob, openAuthModal } = useAuth();

  const [job, setJob] = useState<JobListing | null>(null);
  const [similarJobs, setSimilarJobs] = useState<JobListing[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showRedirectModal, setShowRedirectModal] = useState(false);
  const [quickApplyJob, setQuickApplyJob] = useState<QuickApplyJob | null>(null);
  const [resumes, setResumes] = useState<StoredResume[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadResumes(Boolean(user)).then(({ resumes: list }) => setResumes(list)).catch(() => {});
  }, [user]);

  // Paint cached details synchronously BEFORE first frame (zero skeleton flash!)
  useLayoutEffect(() => {
    if (!id) return;
    const cachedJob = getCachedJobById(id);
    if (cachedJob) {
      setJob(cachedJob);
      setIsLoading(false);
    }
    const cachedList = getCachedJobs({ limit: 5 });
    if (cachedList?.jobs?.length) {
      setSimilarJobs(cachedList.jobs.filter((j) => j.id !== id).slice(0, 3));
    }
  }, [id]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;

      const cachedJob = getCachedJobById(id);
      if (!cachedJob) setIsLoading(true);

      try {
        const [live, listRes] = await Promise.all([
          fetchLiveJobById(id),
          fetchLiveJobs({ limit: 5 }).catch(() => ({ jobs: [] as JobListing[] })),
        ]);
        if (mounted) {
          if (live) setJob(live);
          setSimilarJobs((listRes.jobs || []).filter((j) => j.id !== id).slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to load job details:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleBookmark = async () => {
    if (!job) return;
    if (!user) {
      openAuthModal('login');
      return;
    }
    await toggleSaveJob(job.id);
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const bookmarked = job ? isJobSaved(job.id) : false;

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
        <Header />
        <main style={{ flex: 1, maxWidth: '1120px', width: '100%', margin: '0 auto', padding: '48px 24px' }}>
          <div className="sig-skeleton" style={{ width: '180px', height: '16px', marginBottom: '24px' }} />
          <div className="sig-skeleton" style={{ width: '65%', height: '38px', marginBottom: '16px' }} />
          <div className="sig-skeleton" style={{ width: '100%', height: '260px' }} />
        </main>
        <Footer />
      </div>
    );
  }

  if (!job) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
        <Header />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center' }}>
          <div>
            <h1 className="sig-display" style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '8px', color: '#171B18' }}>
              Opportunity not found
            </h1>
            <p style={{ color: '#555E57', marginBottom: '20px' }}>This listing may have closed or moved.</p>
            <Link href="/jobs" className="sig-btn-primary" style={{ display: 'inline-block', padding: '11px 20px', fontSize: '0.9rem' }}>
              Back to Explore Jobs
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
      <Header />

      <main className="sig-mobile-pad" style={{ flex: 1, maxWidth: '1180px', width: '100%', margin: '0 auto', padding: '36px 24px 72px' }}>
        <div style={{ marginBottom: '24px' }}>
          <button
            type="button"
            onClick={() => router.push('/jobs')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              border: 'none',
              background: 'none',
              color: '#555E57',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={16} /> Back to Explore Jobs
          </button>
        </div>

        <div
          className="sig-two-col"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 350px',
            gap: '28px',
            alignItems: 'start',
          }}
        >
          {/* Left Editorial Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Job Header */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7E1',
                borderRadius: '16px',
                padding: '32px',
                boxShadow: '0 1px 3px rgba(23,27,24,0.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    backgroundColor: '#0B0D0E',
                    color: '#C5FF65',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '1rem',
                    flexShrink: 0,
                  }}
                >
                  {job.companyInitials}
                </div>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 600, color: '#171B18' }}>{job.company}</div>
                  <div style={{ fontSize: '0.85rem', color: '#555E57' }}>
                    {job.category} · <span className="sig-mono" style={{ fontSize: '0.78rem' }}>Posted {job.postedDate}</span>
                  </div>
                </div>
              </div>

              <h1
                className="sig-editorial"
                style={{
                  fontSize: 'clamp(1.9rem, 3.4vw, 2.55rem)',
                  fontWeight: 500,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.16,
                  color: '#171B18',
                  marginBottom: '18px',
                }}
              >
                {job.title}
              </h1>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '0.86rem', padding: '5px 11px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#171B18', fontWeight: 500 }}>
                  <MapPin size={14} /> {job.location}
                </span>
                <span style={{ fontSize: '0.86rem', padding: '5px 11px', borderRadius: '7px', backgroundColor: '#C5FF65', color: '#171B18', fontWeight: 600 }}>
                  {job.workMode}
                </span>
                <span style={{ fontSize: '0.86rem', padding: '5px 11px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#555E57' }}>
                  <Briefcase size={14} /> {job.experience}
                </span>
                <span style={{ fontSize: '0.86rem', padding: '5px 11px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#171B18', fontWeight: 600 }}>
                  <Calendar size={14} /> {job.salary}
                </span>
              </div>
            </div>

            {/* Opportunity Overview */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7E1',
                borderRadius: '16px',
                padding: '32px',
                display: 'flex',
                flexDirection: 'column',
                gap: '26px',
                boxShadow: '0 1px 3px rgba(23,27,24,0.04)',
              }}
            >
              <div>
                <h2 className="sig-display" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#171B18', marginBottom: '12px' }}>
                  Role Overview
                </h2>
                <p style={{ fontSize: '1rem', color: '#171B18', lineHeight: 1.75, whiteSpace: 'pre-line', fontWeight: 400 }}>
                  {job.description}
                </p>
              </div>

              {job.responsibilities?.length > 0 && (
                <div>
                  <h3 className="sig-display" style={{ fontSize: '1.12rem', fontWeight: 700, color: '#171B18', marginBottom: '12px' }}>
                    Responsibilities
                  </h3>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {job.responsibilities.map((item, idx) => (
                      <li key={idx} style={{ display: 'flex', gap: '10px', fontSize: '0.96rem', color: '#555E57', lineHeight: 1.65 }}>
                        <span style={{ color: '#171B18', fontWeight: 700 }}>•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {job.requirements?.length > 0 && (
                <div>
                  <h3 className="sig-display" style={{ fontSize: '1.12rem', fontWeight: 700, color: '#171B18', marginBottom: '12px' }}>
                    Requirements
                  </h3>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {job.requirements.map((item, idx) => (
                      <li key={idx} style={{ display: 'flex', gap: '10px', fontSize: '0.96rem', color: '#555E57', lineHeight: 1.65 }}>
                        <span style={{ color: '#171B18', fontWeight: 700 }}>•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {job.skills?.length > 0 && (
                <div>
                  <h3 className="sig-display" style={{ fontSize: '1.12rem', fontWeight: 700, color: '#171B18', marginBottom: '12px' }}>
                    Skills &amp; Technologies
                  </h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        style={{
                          fontSize: '0.84rem',
                          padding: '5px 12px',
                          borderRadius: '7px',
                          backgroundColor: '#F5F4EF',
                          border: '1px solid #E5E7E1',
                          color: '#171B18',
                          fontWeight: 500,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Similar Opportunities */}
            {similarJobs.length > 0 && (
              <div>
                <h2 className="sig-display" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#171B18', marginBottom: '14px' }}>
                  Related Opportunities
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                  {similarJobs.map((sim) => (
                    <Link
                      key={sim.id}
                      href={`/jobs/${sim.id}`}
                      className="sig-card-light"
                      style={{ padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}
                    >
                      <div>
                        <div style={{ fontSize: '0.84rem', color: '#555E57', fontWeight: 600, marginBottom: '4px' }}>{sim.company}</div>
                        <div style={{ fontSize: '1rem', fontWeight: 700, color: '#171B18' }}>{sim.title}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span className="sig-mono" style={{ fontSize: '0.78rem', color: '#555E57' }}>{sim.workMode}</span>
                        <ArrowUpRight size={15} color="#171B18" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky White Sidebar */}
          <aside
            style={{
              position: 'sticky',
              top: '84px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7E1',
              borderRadius: '16px',
              padding: '26px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              boxShadow: '0 4px 20px rgba(23,27,24,0.05)',
            }}
          >
            <div>
              <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#737B75', fontWeight: 600, textTransform: 'uppercase' }}>
                Compensation
              </span>
              <div className="sig-display" style={{ fontSize: '1.35rem', fontWeight: 700, color: '#171B18', marginTop: '2px' }}>
                {job.salary}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!user) {
                  openAuthModal('login');
                  return;
                }
                setQuickApplyJob({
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
                });
              }}
              style={{
                width: '100%',
                padding: '13px 16px',
                fontSize: '0.96rem',
                fontWeight: 700,
                borderRadius: '10px',
                border: 'none',
                backgroundColor: '#151714',
                color: '#E2FC55',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <Zap size={16} fill="#E2FC55" /> Quick Apply
            </button>

            <button
              type="button"
              onClick={() => {
                if (!user) {
                  openAuthModal('login');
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
                  sourcePage: `/jobs/${job.id}`,
                }).catch(() => {});
                setShowRedirectModal(true);
              }}
              className="sig-btn-secondary"
              style={{
                width: '100%',
                padding: '11px 16px',
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              Apply on Site <ExternalLink size={15} />
            </button>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={handleBookmark}
                className="sig-btn-secondary"
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  fontSize: '0.86rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  backgroundColor: bookmarked ? '#C5FF65' : '#FFFFFF',
                  borderColor: bookmarked ? '#171B18' : '#D2D6CE',
                }}
              >
                <Bookmark size={14} fill={bookmarked ? '#171B18' : 'none'} />
                {bookmarked ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="sig-btn-secondary"
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  fontSize: '0.86rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <Share2 size={14} />
                {copied ? 'Copied' : 'Share'}
              </button>
            </div>

            <div style={{ paddingTop: '14px', borderTop: '1px solid #EAECE7', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: '#555E57' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Company</span>
                <span style={{ color: '#171B18', fontWeight: 600 }}>{job.company}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Work mode</span>
                <span style={{ color: '#171B18', fontWeight: 600 }}>{job.workMode}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Experience</span>
                <span style={{ color: '#171B18', fontWeight: 600 }}>{job.experience}</span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />

      {showRedirectModal && <RedirectModal job={job} onClose={() => setShowRedirectModal(false)} />}
      <QuickApplyModal
        job={quickApplyJob}
        resumes={resumes}
        isAuthenticated={Boolean(user)}
        sourcePage={`/jobs/${job.id}`}
        onClose={() => setQuickApplyJob(null)}
      />
    </div>
  );
}
