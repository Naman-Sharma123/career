'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Send,
  ExternalLink,
  Trash2,
  Flame,
  FileText,
  Briefcase,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import PortalShell from '@/components/portal/PortalShell';
import JourneyBar from '@/components/portal/JourneyBar';
import { useAuth } from '@/components/authentations';
import {
  deleteApplication,
  getJourneyFlags,
  loadApplications,
  loadProfile,
  loadResumes,
  updateApplicationStatus,
} from '@/lib/career-client';
import type { ApplicationStatus, JobApplication } from '@/lib/career-types';

const STATUS_META: Record<ApplicationStatus, { label: string; bg: string; color: string }> = {
  saved: { label: 'Saved', bg: '#F2F1EB', color: '#525750' },
  applied: { label: 'Applied', bg: '#E2FC55', color: '#151714' },
  interviewing: { label: 'Interviewing', bg: '#DCFCE7', color: '#166534' },
  offer: { label: 'Offer', bg: '#151714', color: '#E2FC55' },
  rejected: { label: 'Closed', bg: '#FEE2E2', color: '#991B1B' },
};

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('all');
  const [profileReady, setProfileReady] = useState(false);
  const [resumeCount, setResumeCount] = useState(0);
  const [flags, setFlags] = useState<{ visitedAts?: boolean; visitedDiscover?: boolean }>({});

  useEffect(() => {
    const isAuth = Boolean(user);
    Promise.all([loadApplications(isAuth), loadProfile(isAuth), loadResumes(isAuth)]).then(
      ([apps, prof, res]) => {
        setApplications(apps.applications);
        setProfileReady(Boolean(prof.profile.fullName));
        setResumeCount(res.resumes.length);
      }
    );
    setFlags(getJourneyFlags());
  }, [user]);

  const counts = useMemo(() => {
    const base = { all: applications.length, saved: 0, applied: 0, interviewing: 0, offer: 0, rejected: 0 };
    for (const a of applications) {
      if (base[a.status] !== undefined) base[a.status] += 1;
    }
    return base;
  }, [applications]);

  const visible = useMemo(
    () => (filter === 'all' ? applications : applications.filter((a) => a.status === filter)),
    [applications, filter]
  );

  const handleStatusChange = async (id: string, nextStatus: ApplicationStatus) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: nextStatus, updatedAt: new Date().toISOString() } : a
      )
    );
    await updateApplicationStatus(id, { status: nextStatus }, Boolean(user));
  };

  const handleDelete = async (id: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== id));
    await deleteApplication(id, Boolean(user));
  };

  const completed = {
    profile: profileReady,
    resume: resumeCount > 0,
    ats: Boolean(flags.visitedAts),
    discover: Boolean(flags.visitedDiscover),
    applied: applications.length > 0,
  };

  return (
    <PortalShell
      pageTitle="Applications Tracker"
      pageSubtitle="Monitor every Quick Apply, tailored resume submission, and interview stage."
      headerActions={
        <Link href="/discover" className="pt-btn-lime">
          <Flame size={15} /> Find More Jobs
        </Link>
      }
    >
      <JourneyBar completed={completed} activeKey="applied" />

      {/* Metric Summary Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '12px',
        }}
      >
        {[
          { id: 'all', label: 'Total Tracked', val: counts.all, icon: Briefcase },
          { id: 'applied', label: 'Applied', val: counts.applied, icon: Send },
          { id: 'interviewing', label: 'Interviewing', val: counts.interviewing, icon: Clock },
          { id: 'offer', label: 'Offers', val: counts.offer, icon: CheckCircle2 },
        ].map((stat) => {
          const Icon = stat.icon;
          const active = filter === stat.id;
          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => setFilter(stat.id as any)}
              className="pt-card"
              style={{
                padding: '16px 18px',
                textAlign: 'left',
                cursor: 'pointer',
                border: '2px solid',
                borderColor: active ? '#151714' : '#E4E3DC',
                background: active ? '#151714' : '#FFFFFF',
                color: active ? '#FFFFFF' : '#151714',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, opacity: 0.78 }}>{stat.label}</span>
                <Icon size={16} color={active ? '#E2FC55' : '#525750'} />
              </div>
              <div style={{ fontSize: '1.9rem', fontWeight: 700, marginTop: '6px', lineHeight: 1 }}>
                {stat.val}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {(['all', 'applied', 'interviewing', 'offer', 'rejected'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`pt-pill-tab ${filter === st ? 'active' : ''}`}
          >
            {st === 'all' ? `All (${counts.all})` : `${STATUS_META[st].label} (${counts[st]})`}
          </button>
        ))}
      </div>

      {/* Applications List */}
      {visible.length === 0 ? (
        <div className="pt-card" style={{ padding: '44px 24px', textAlign: 'center' }}>
          <Sparkles size={28} color="#7F847C" style={{ margin: '0 auto 10px' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>No applications in this stage yet</h3>
          <p style={{ fontSize: '0.88rem', color: '#7F847C', margin: '6px 0 18px' }}>
            Swipe right in Quick Swipe or browse live jobs to submit your first application.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/discover" className="pt-btn-lime">
              <Flame size={15} /> Open Quick Swipe
            </Link>
            <Link href="/jobs" className="pt-btn-dark">
              Browse Job Board
            </Link>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {visible.map((app) => {
            const meta = STATUS_META[app.status] || STATUS_META.applied;
            return (
              <div
                key={app.id}
                className="pt-card"
                style={{
                  padding: '18px 20px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                }}
              >
                <div style={{ flex: '1 1 280px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span
                      className="sig-mono"
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: '999px',
                        background: meta.bg,
                        color: meta.color,
                      }}
                    >
                      {meta.label.toUpperCase()}
                    </span>
                    {typeof app.matchScore === 'number' && (
                      <span className="sig-mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4D7C0F' }}>
                        {app.matchScore}% Match
                      </span>
                    )}
                    <span style={{ fontSize: '0.75rem', color: '#7F847C' }}>
                      {app.applyMethod === 'quick-apply' ? '⚡ Quick Apply' : app.applyMethod === 'tailored' ? 'Tailored' : 'External ATS'}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: '6px' }}>
                    {app.jobTitle}
                  </h3>
                  <div style={{ fontSize: '0.84rem', color: '#525750', marginTop: '2px' }}>
                    {app.company} · {app.location}
                    {app.salary ? ` · ${app.salary}` : ''}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px', fontSize: '0.76rem', color: '#7F847C' }}>
                    <span>Applied {new Date(app.appliedAt).toLocaleDateString()}</span>
                    {app.resumeTitle && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#151714', fontWeight: 600 }}>
                        <FileText size={12} /> {app.resumeTitle}
                      </span>
                    )}
                  </div>
                  {app.coverNote && (
                    <p
                      style={{
                        marginTop: '8px',
                        padding: '8px 12px',
                        borderRadius: '10px',
                        background: '#F7F6F1',
                        fontSize: '0.78rem',
                        color: '#525750',
                        lineHeight: 1.45,
                      }}
                    >
                      {app.coverNote}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <select
                    className="pt-select"
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value as ApplicationStatus)}
                    style={{ width: 'auto', padding: '8px 12px', fontSize: '0.82rem', fontWeight: 600 }}
                  >
                    <option value="applied">Applied</option>
                    <option value="interviewing">Interviewing</option>
                    <option value="offer">Offer</option>
                    <option value="rejected">Closed</option>
                  </select>

                  {(app.applyUrl || app.sourceUrl) && (
                    <a
                      href={app.applyUrl || app.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pt-btn-icon"
                      title="Open employer link"
                    >
                      <ExternalLink size={15} />
                    </a>
                  )}

                  <button
                    type="button"
                    className="pt-btn-icon"
                    title="Remove application"
                    onClick={() => handleDelete(app.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PortalShell>
  );
}
