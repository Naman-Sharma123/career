'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Pencil,
  Phone,
  ChevronDown,
  ChevronUp,
  Download,
  Printer,
  Briefcase,
  GraduationCap,
  FileText,
  Plus,
  Trash2,
  Star,
  Check,
  Sparkles,
  Upload,
  Bookmark,
  Globe,
  ExternalLink,
  X,
} from 'lucide-react';
import PortalShell from '@/components/portal/PortalShell';
import StripedMatchBar from '@/components/portal/StripedMatchBar';
import JourneyBar from '@/components/portal/JourneyBar';
import AvatarPickerModal from '@/components/portal/AvatarPickerModal';
import {
  AVATAR_EVENT_NAME,
  DEFAULT_AVATAR_URL,
  getStoredAvatarUrl,
  setStoredAvatarUrl,
} from '@/lib/avatars';
import { useAuth } from '@/components/authentations';
import {
  deleteResume,
  getJourneyFlags,
  loadApplications,
  loadProfile,
  loadResumes,
  saveProfile,
  saveResume,
  setDefaultResume,
} from '@/lib/career-client';
import { computeProfileMatchBreakdown } from '@/lib/ats-engine';
import {
  createEmptyProfile,
  createSampleProfile,
  type EducationItem,
  type ExperienceItem,
  type StoredResume,
  type UserProfile,
} from '@/lib/career-types';

type ProfileTab = 'personal' | 'education' | 'objective' | 'experience' | 'resumes';

export default function ProfilePortalPage() {
  const { user, openAuthModal } = useAuth();
  const [profile, setProfile] = useState<UserProfile>(createEmptyProfile());
  const [resumes, setResumes] = useState<StoredResume[]>([]);
  const [appCount, setAppCount] = useState(0);
  const [activeTab, setActiveTab] = useState<ProfileTab>('objective');
  const [basicExpanded, setBasicExpanded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [synced, setSynced] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [flags, setFlags] = useState<{ visitedAts?: boolean; visitedDiscover?: boolean }>({});
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(DEFAULT_AVATAR_URL);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    const isAuth = Boolean(user);
    Promise.all([
      loadProfile(isAuth, user ? { name: user.name, email: user.email, phone: user.mobile } : undefined),
      loadResumes(isAuth),
      loadApplications(isAuth),
    ]).then(([p, r, a]) => {
      setProfile(p.profile);
      if (p.profile.avatarUrl) {
        setAvatarUrl(p.profile.avatarUrl);
        setStoredAvatarUrl(p.profile.avatarUrl);
      }
      setSynced(p.synced);
      setResumes(r.resumes);
      setAppCount(a.applications.length);
    });
    setFlags(getJourneyFlags());
  }, [user]);

  const breakdown = computeProfileMatchBreakdown(
    profile,
    resumes.length,
    appCount,
    Boolean(flags.visitedAts),
    Boolean(flags.visitedDiscover)
  );

  const initials = (profile.fullName || user?.name || 'YC')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || '')
    .join('');

  const handleSave = async (nextProfile = profile) => {
    setSaving(true);
    try {
      const res = await saveProfile(nextProfile, Boolean(user));
      setProfile(res.profile);
      setSynced(res.synced);
      setSavedMsg(res.synced ? 'Saved to cloud' : 'Saved locally');
      setTimeout(() => setSavedMsg(''), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleLoadSample = async () => {
    const sample = createSampleProfile(user?.id || 'guest');
    setProfile(sample);
    await handleSave(sample);
  };

  const handleAddSkill = () => {
    const cleaned = skillInput.trim();
    if (!cleaned) return;
    if (!profile.skills.includes(cleaned)) {
      setProfile((prev) => ({ ...prev, skills: [...prev.skills, cleaned] }));
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    setProfile((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const handleAddEducation = () => {
    const item: EducationItem = {
      id: `edu_${Date.now()}`,
      institution: '',
      degree: 'B.Tech',
      field: 'Computer Science',
      startYear: '2021',
      endYear: '2025',
      gpa: '',
      location: '',
    };
    setProfile((prev) => ({ ...prev, education: [item, ...prev.education] }));
  };

  const handleAddExperience = () => {
    const item: ExperienceItem = {
      id: `exp_${Date.now()}`,
      role: '',
      company: '',
      location: 'Remote',
      workMode: 'Remote',
      startDate: 'Jan 2025',
      endDate: 'Present',
      current: true,
      summary: '',
      highlights: [],
    };
    setProfile((prev) => ({ ...prev, experience: [item, ...prev.experience] }));
  };

  const handleUploadResumeFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    let plainText = '';
    if (file.type.startsWith('text/') || /\.(txt|md|tex)$/i.test(file.name)) {
      plainText = await file.text();
    } else {
      plainText = `Uploaded resume file: ${file.name}\nCandidate: ${profile.fullName}\nSkills: ${profile.skills.join(', ')}\n(Tip: Paste full text in ATS Checker or edit in Resume Studio for deep keyword analysis.)`;
    }
    const result = await saveResume(
      {
        title: file.name.replace(/\.[^.]+$/, ''),
        mode: 'upload',
        plainText,
        fileName: file.name,
        fileSize: file.size,
        isDefault: resumes.length === 0,
      },
      Boolean(user)
    );
    setResumes((prev) => [
      result.resume,
      ...prev.map((r) => (result.resume.isDefault ? { ...r, isDefault: false } : r)),
    ]);
    setSavedMsg('Resume added to vault');
    setTimeout(() => setSavedMsg(''), 2500);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDeleteResume = async (id: string) => {
    await deleteResume(id, Boolean(user));
    setResumes((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSetDefault = async (id: string) => {
    await setDefaultResume(id, Boolean(user));
    setResumes((prev) => prev.map((r) => ({ ...r, isDefault: r.id === id })));
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(profile.fullName || 'skye-profile').toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: ProfileTab; label: string }[] = [
    { id: 'personal', label: 'Personal Information' },
    { id: 'education', label: 'Educational Background' },
    { id: 'objective', label: 'Job Objective' },
    { id: 'experience', label: 'Experience' },
    { id: 'resumes', label: `Resumes (${resumes.length})` },
  ];

  return (
    <PortalShell>
      <JourneyBar completed={breakdown.completedSteps} activeKey="profile" />

      {!user && (
        <div
          className="pt-card-soft pt-no-print"
          style={{
            padding: '12px 16px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            background: '#F9FDE8',
            borderColor: '#D6EC8A',
          }}
        >
          <span style={{ fontSize: '0.86rem', color: '#2F362B', fontWeight: 500 }}>
            Preview mode — changes save locally. Sign in to sync your profile, resumes & applications across devices.
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={handleLoadSample} className="pt-pill-tab" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
              <Sparkles size={13} /> Fill Sample
            </button>
            <button type="button" onClick={() => openAuthModal('login')} className="pt-btn-dark" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
              Sign in
            </button>
          </div>
        </div>
      )}

      {/* Main 2-Column Portal Layout matching Reference Image 1 */}
      <div className="pt-profile-grid">
        {/* LEFT CANDIDATE CARD */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Hero Portrait Card */}
          <div className="pt-card" style={{ padding: '20px', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ minWidth: 0 }}>
                <h2
                  style={{
                    fontSize: '1.65rem',
                    fontWeight: 700,
                    letterSpacing: '-0.025em',
                    lineHeight: 1.15,
                    color: '#151714',
                  }}
                >
                  {profile.fullName || 'Your Name'}
                </h2>
                <p style={{ fontSize: '0.84rem', color: '#7F847C', marginTop: '4px' }}>
                  {profile.location || 'Add location'}
                  {profile.age ? `, ${profile.age}` : ''}
                </p>
                {profile.education[0] && (
                  <span
                    style={{
                      display: 'inline-block',
                      marginTop: '12px',
                      padding: '6px 12px',
                      borderRadius: '999px',
                      background: '#F2F1EB',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#151714',
                    }}
                  >
                    {profile.education[0].degree}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setAvatarPickerOpen(true)}
                title="Click to choose Boy or Girl avatar"
                style={{
                  position: 'relative',
                  width: '92px',
                  height: '92px',
                  borderRadius: '50%',
                  border: '3px solid #E2FC55',
                  padding: 0,
                  background: '#F2F1EB',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  flexShrink: 0,
                  boxShadow: '0 8px 22px rgba(21,23,20,0.1)',
                }}
              >
                <img
                  src={profile.avatarUrl || avatarUrl || DEFAULT_AVATAR_URL}
                  alt={profile.fullName || 'Candidate avatar'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: '2px',
                    right: '2px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: '#151714',
                    color: '#E2FC55',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #FFFFFF',
                  }}
                >
                  <Pencil size={11} />
                </span>
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                marginTop: '18px',
                paddingTop: '16px',
                borderTop: '1px solid #EFECE3',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#151714' }}>
                  {profile.headline || profile.objective?.targetRole || 'Set your headline'}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#7F847C' }}>
                  {profile.objective?.yearsExperience ?? 0} years experience
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="pt-btn-icon"
                  onClick={() => setActiveTab('personal')}
                  title="Edit personal information"
                >
                  <Pencil size={15} />
                </button>
                <a
                  href={profile.phone ? `tel:${profile.phone}` : '#'}
                  onClick={(e) => {
                    if (!profile.phone) {
                      e.preventDefault();
                      setActiveTab('personal');
                    }
                  }}
                  className="pt-btn-icon"
                  style={{ background: '#E2FC55', borderColor: '#E2FC55' }}
                  title="Phone contact"
                >
                  <Phone size={15} />
                </a>
              </div>
            </div>
          </div>

          {/* Expandable Basic Information */}
          <div className="pt-card" style={{ padding: '16px 18px' }}>
            <button
              type="button"
              onClick={() => setBasicExpanded((v) => !v)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: 600,
                color: '#151714',
              }}
            >
              <span>Basic Information</span>
              <span
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: '#F2F1EB',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {basicExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </span>
            </button>
            {basicExpanded && (
              <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.84rem', color: '#525750' }}>
                <div><strong>Email:</strong> {profile.email || '—'}</div>
                <div><strong>Phone:</strong> {profile.phone || '—'}</div>
                <div><strong>Work Mode:</strong> {profile.objective?.workMode || 'Remote'}</div>
                <div><strong>Salary Goal:</strong> {profile.objective?.expectedSalary || '—'}</div>
                <div><strong>Notice Period:</strong> {profile.objective?.noticePeriod || 'Immediate'}</div>
                <div><strong>Sync:</strong> {synced ? 'Neon Cloud' : 'Browser Draft'}</div>
              </div>
            )}
          </div>

          {/* Job Match / Readiness Card with Diagonal-Striped Bars (Reference Image 1) */}
          <div className="pt-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '1.05rem', fontWeight: 600, color: '#151714' }}>Job Match</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.9rem', fontWeight: 700, lineHeight: 1, letterSpacing: '-0.03em' }}>
                  {breakdown.overall}%
                </div>
                <div style={{ fontSize: '0.74rem', color: '#7F847C', marginTop: '2px' }}>Match Rate</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {breakdown.bars.map((bar) => (
                <StripedMatchBar
                  key={bar.label}
                  label={bar.label}
                  score={bar.score}
                  tone={bar.tone}
                  hint={bar.hint}
                />
              ))}
            </div>

            <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
              <Link href="/ats" className="pt-btn-dark" style={{ flex: 1, padding: '10px', fontSize: '0.8rem' }}>
                Run ATS Check
              </Link>
              <Link href="/resume" className="pt-btn-lime" style={{ flex: 1, padding: '10px', fontSize: '0.8rem' }}>
                Tailor Resume
              </Link>
            </div>
          </div>
        </div>

        {/* RIGHT TABBED PANEL (Reference Image 1) */}
        <div className="pt-card" style={{ padding: '22px', minHeight: '620px' }}>
          {/* Top Pill Tabs + Download / Print Icons */}
          <div
            className="pt-no-print"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              paddingBottom: '18px',
              borderBottom: '1px solid #EFECE3',
              marginBottom: '22px',
            }}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`pt-pill-tab ${activeTab === tab.id ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="pt-btn-icon" onClick={handleDownloadJson} title="Download profile JSON">
                <Download size={16} />
              </button>
              <button type="button" className="pt-btn-icon" onClick={() => window.print()} title="Print profile">
                <Printer size={16} />
              </button>
            </div>
          </div>

          {/* TAB: PERSONAL INFORMATION */}
          {activeTab === 'personal' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Full Name</label>
                  <input
                    className="pt-input"
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    placeholder="e.g. Aarav Mehta"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Headline / Current Role</label>
                  <input
                    className="pt-input"
                    value={profile.headline}
                    onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                    placeholder="e.g. Full-Stack Software Engineer"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Email</label>
                  <input
                    className="pt-input"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Phone</label>
                  <input
                    className="pt-input"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>City / Country</label>
                  <input
                    className="pt-input"
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    placeholder="Bengaluru, India"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Age (optional)</label>
                  <input
                    className="pt-input"
                    value={profile.age || ''}
                    onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                    placeholder="24"
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Professional Bio / Summary</label>
                <textarea
                  className="pt-textarea"
                  rows={4}
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  placeholder="Write a crisp 2–3 line pitch used across your tailored resumes and Quick Apply notes..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>LinkedIn URL</label>
                  <input
                    className="pt-input"
                    value={profile.linkedinUrl || ''}
                    onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>GitHub URL</label>
                  <input
                    className="pt-input"
                    value={profile.githubUrl || ''}
                    onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Portfolio URL</label>
                  <input
                    className="pt-input"
                    value={profile.portfolioUrl || ''}
                    onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })}
                    placeholder="https://yourdomain.dev"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: EDUCATION */}
          {activeTab === 'education' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Educational Background</h3>
                <button type="button" onClick={handleAddEducation} className="pt-btn-lime" style={{ padding: '8px 14px', fontSize: '0.82rem' }}>
                  <Plus size={15} /> Add Degree
                </button>
              </div>
              {profile.education.length === 0 && (
                <div className="pt-card-soft" style={{ padding: '28px', textAlign: 'center', color: '#7F847C' }}>
                  No education added yet. Click &ldquo;Add Degree&rdquo; to build your academic timeline.
                </div>
              )}
              {profile.education.map((edu, idx) => (
                <div key={edu.id} className="pt-card-soft" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.9rem' }}>
                      <span style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        <GraduationCap size={15} />
                      </span>
                      Education #{idx + 1}
                    </span>
                    <button
                      type="button"
                      className="pt-btn-icon"
                      style={{ width: '32px', height: '32px' }}
                      onClick={() =>
                        setProfile((prev) => ({
                          ...prev,
                          education: prev.education.filter((e) => e.id !== edu.id),
                        }))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="Institution"
                      value={edu.institution}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          education: prev.education.map((x) => (x.id === edu.id ? { ...x, institution: e.target.value } : x)),
                        }))
                      }
                    />
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="Degree (e.g. B.Tech)"
                      value={edu.degree}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          education: prev.education.map((x) => (x.id === edu.id ? { ...x, degree: e.target.value } : x)),
                        }))
                      }
                    />
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="Field of Study"
                      value={edu.field}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          education: prev.education.map((x) => (x.id === edu.id ? { ...x, field: e.target.value } : x)),
                        }))
                      }
                    />
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="GPA / Score"
                      value={edu.gpa || ''}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          education: prev.education.map((x) => (x.id === edu.id ? { ...x, gpa: e.target.value } : x)),
                        }))
                      }
                    />
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="Start Year"
                      value={edu.startYear}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          education: prev.education.map((x) => (x.id === edu.id ? { ...x, startYear: e.target.value } : x)),
                        }))
                      }
                    />
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="End Year"
                      value={edu.endYear}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          education: prev.education.map((x) => (x.id === edu.id ? { ...x, endYear: e.target.value } : x)),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB: JOB OBJECTIVE (Reference Image 1 default view: objective + timeline!) */}
          {activeTab === 'objective' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#525750', marginBottom: '5px' }}>Target Role</label>
                  <input
                    className="pt-input"
                    value={profile.objective.targetRole}
                    onChange={(e) =>
                      setProfile({ ...profile, objective: { ...profile.objective, targetRole: e.target.value } })
                    }
                    placeholder="e.g. Frontend / Full-Stack Engineer"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#525750', marginBottom: '5px' }}>Expected Salary</label>
                  <input
                    className="pt-input"
                    value={profile.objective.expectedSalary}
                    onChange={(e) =>
                      setProfile({ ...profile, objective: { ...profile.objective, expectedSalary: e.target.value } })
                    }
                    placeholder="e.g. $90k - $130k / ₹20 LPA"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#525750', marginBottom: '5px' }}>Work Mode</label>
                  <select
                    className="pt-select"
                    value={profile.objective.workMode}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        objective: { ...profile.objective, workMode: e.target.value as any },
                      })
                    }
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                    <option value="Any">Any</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#525750', marginBottom: '5px' }}>Years of Experience</label>
                  <input
                    className="pt-input"
                    type="number"
                    min={0}
                    max={40}
                    value={profile.objective.yearsExperience}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        objective: { ...profile.objective, yearsExperience: Number(e.target.value) || 0 },
                      })
                    }
                  />
                </div>
              </div>

              {/* Skills Tag Editor */}
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '8px' }}>
                  Core Skills ({profile.skills.length})
                </label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                  <input
                    className="pt-input"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Add a skill (e.g. Next.js, TypeScript, AWS) and press Enter"
                  />
                  <button type="button" onClick={handleAddSkill} className="pt-btn-dark" style={{ flexShrink: 0 }}>
                    <Plus size={15} /> Add
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '999px',
                        background: '#F2F1EB',
                        border: '1px solid #E4E3DC',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                      }}
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'inline-flex', color: '#7F847C' }}
                        aria-label={`Remove ${skill}`}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                  {profile.skills.length === 0 && (
                    <span style={{ fontSize: '0.84rem', color: '#7F847C' }}>
                      Add at least 6–10 skills to unlock accurate match scores in Swipe Discovery.
                    </span>
                  )}
                </div>
              </div>

              {/* Clean Experience Timeline Preview (matching Reference Image 1) */}
              <div style={{ paddingTop: '12px', borderTop: '1px solid #EFECE3' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700 }}>Career Timeline</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('experience')}
                    style={{ border: 'none', background: 'transparent', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    Edit roles
                  </button>
                </div>
                {profile.experience.length === 0 ? (
                  <div className="pt-card-soft" style={{ padding: '20px', fontSize: '0.86rem', color: '#7F847C' }}>
                    No roles yet — add your experience or click &ldquo;Fill Sample&rdquo; above to preview the timeline.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    {profile.experience.map((exp) => (
                      <div key={exp.id} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                        <span
                          style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '50%',
                            background: '#F4F3EE',
                            border: '1px solid #E4E3DC',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Briefcase size={16} color="#151714" />
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', alignItems: 'baseline' }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: '#151714' }}>
                                {exp.role || 'Role Title'}
                              </div>
                              <div style={{ fontSize: '0.84rem', color: '#7F847C' }}>{exp.company || 'Company'}</div>
                            </div>
                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#151714' }}>
                              {exp.startDate} – {exp.current ? 'Present' : exp.endDate} · {exp.workMode.toLowerCase()}
                            </span>
                          </div>
                          {exp.summary && (
                            <p style={{ fontSize: '0.86rem', color: '#61665F', marginTop: '6px', lineHeight: 1.55 }}>
                              {exp.summary}
                            </p>
                          )}
                          {exp.highlights.length > 0 && (
                            <ul style={{ margin: '8px 0 0 18px', fontSize: '0.84rem', color: '#525750', lineHeight: 1.55 }}>
                              {exp.highlights.slice(0, 3).map((h, i) => (
                                <li key={i}>{h}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: EXPERIENCE EDITOR */}
          {activeTab === 'experience' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Work Experience</h3>
                <button type="button" onClick={handleAddExperience} className="pt-btn-lime" style={{ padding: '8px 14px', fontSize: '0.82rem' }}>
                  <Plus size={15} /> Add Role
                </button>
              </div>
              {profile.experience.map((exp, idx) => (
                <div key={exp.id} className="pt-card-soft" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Role #{idx + 1}</span>
                    <button
                      type="button"
                      className="pt-btn-icon"
                      style={{ width: '32px', height: '32px' }}
                      onClick={() =>
                        setProfile((prev) => ({
                          ...prev,
                          experience: prev.experience.filter((x) => x.id !== exp.id),
                        }))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px' }}>
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="Role title"
                      value={exp.role}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          experience: prev.experience.map((x) => (x.id === exp.id ? { ...x, role: e.target.value } : x)),
                        }))
                      }
                    />
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="Company"
                      value={exp.company}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          experience: prev.experience.map((x) => (x.id === exp.id ? { ...x, company: e.target.value } : x)),
                        }))
                      }
                    />
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="Start (e.g. Jun 2024)"
                      value={exp.startDate}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          experience: prev.experience.map((x) => (x.id === exp.id ? { ...x, startDate: e.target.value } : x)),
                        }))
                      }
                    />
                    <input
                      className="pt-input"
                      style={{ background: '#FFFFFF' }}
                      placeholder="End (or Present)"
                      value={exp.endDate}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          experience: prev.experience.map((x) =>
                            x.id === exp.id ? { ...x, endDate: e.target.value, current: /present/i.test(e.target.value) } : x
                          ),
                        }))
                      }
                    />
                  </div>
                  <textarea
                    className="pt-textarea"
                    style={{ background: '#FFFFFF' }}
                    rows={2}
                    placeholder="Role summary"
                    value={exp.summary}
                    onChange={(e) =>
                      setProfile((prev) => ({
                        ...prev,
                        experience: prev.experience.map((x) => (x.id === exp.id ? { ...x, summary: e.target.value } : x)),
                      }))
                    }
                  />
                  <textarea
                    className="pt-textarea"
                    style={{ background: '#FFFFFF' }}
                    rows={3}
                    placeholder="Impact bullet points (one per line)"
                    value={exp.highlights.join('\n')}
                    onChange={(e) =>
                      setProfile((prev) => ({
                        ...prev,
                        experience: prev.experience.map((x) =>
                          x.id === exp.id ? { ...x, highlights: e.target.value.split('\n') } : x
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {/* TAB: RESUME VAULT */}
          {activeTab === 'resumes' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Stored Resume Vault</h3>
                  <p style={{ fontSize: '0.84rem', color: '#7F847C' }}>
                    Store multiple tailored resumes for Quick Apply & ATS checks.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.md,.tex"
                    style={{ display: 'none' }}
                    onChange={handleUploadResumeFile}
                  />
                  <button
                    type="button"
                    className="pt-btn-dark"
                    onClick={() => fileInputRef.current?.click()}
                    style={{ padding: '9px 14px', fontSize: '0.82rem' }}
                  >
                    <Upload size={14} /> Upload Resume
                  </button>
                  <Link href="/resume" className="pt-btn-lime" style={{ padding: '9px 14px', fontSize: '0.82rem' }}>
                    <Plus size={14} /> Create New
                  </Link>
                </div>
              </div>

              {resumes.length === 0 ? (
                <div className="pt-card-soft" style={{ padding: '32px', textAlign: 'center' }}>
                  <FileText size={28} color="#7F847C" style={{ margin: '0 auto 10px' }} />
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>No resumes stored yet</div>
                  <p style={{ fontSize: '0.86rem', color: '#7F847C', margin: '6px 0 16px' }}>
                    Upload a file or build one with our ATS templates or Overleaf-style LaTeX editor.
                  </p>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link href="/resume?mode=template" className="pt-btn-lime">Pick a Template</Link>
                    <Link href="/resume?mode=latex" className="pt-btn-dark">Open LaTeX Editor</Link>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {resumes.map((r) => (
                    <div
                      key={r.id}
                      className="pt-card-soft"
                      style={{
                        padding: '14px 16px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        background: r.isDefault ? '#F5FDE2' : '#F7F6F1',
                        borderColor: r.isDefault ? '#C5E96A' : '#E4E3DC',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <span
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '12px',
                            background: '#FFFFFF',
                            border: '1px solid #E4E3DC',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <FileText size={18} />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '0.94rem' }}>{r.title}</strong>
                            <span className="sig-mono" style={{ fontSize: '0.68rem', padding: '2px 7px', borderRadius: '999px', background: '#151714', color: '#E2FC55' }}>
                              {r.mode.toUpperCase()}
                            </span>
                            {r.isDefault && (
                              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4D7C0F' }}>
                                ★ Default
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#7F847C' }}>
                            {r.targetJobTitle ? `Tailored for ${r.targetJobTitle} · ` : ''}
                            Updated {new Date(r.updatedAt).toLocaleDateString()}
                            {typeof r.atsScore === 'number' ? ` · ATS ${r.atsScore}%` : ''}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        {!r.isDefault && (
                          <button
                            type="button"
                            className="pt-btn-icon"
                            title="Set as default"
                            onClick={() => handleSetDefault(r.id)}
                          >
                            <Star size={15} />
                          </button>
                        )}
                        <Link
                          href={`/ats?resumeId=${encodeURIComponent(r.id)}`}
                          className="pt-pill-tab"
                          style={{ padding: '7px 12px', fontSize: '0.78rem' }}
                        >
                          ATS Check
                        </Link>
                        {r.mode !== 'upload' && (
                          <Link
                            href={`/resume?mode=${r.mode}&resumeId=${encodeURIComponent(r.id)}`}
                            className="pt-btn-icon"
                            title="Open in Studio"
                          >
                            <ExternalLink size={14} />
                          </Link>
                        )}
                        <button
                          type="button"
                          className="pt-btn-icon"
                          title="Delete resume"
                          onClick={() => handleDeleteResume(r.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Floating Bottom Action Pill Bar (matching Reference Image 1) */}
      <div className="pt-floating-actions pt-no-print">
        <Link href="/discover" className="pt-btn-icon" title="Swipe jobs">
          <Globe size={17} />
        </Link>
        <Link href="/saved-jobs" className="pt-btn-icon" title="Saved jobs">
          <Bookmark size={17} />
        </Link>
        <button
          type="button"
          className="pt-btn-lime"
          onClick={() => handleSave()}
          disabled={saving}
          style={{ padding: '11px 22px' }}
        >
          {savedMsg ? <Check size={16} /> : <Check size={16} />}
          {saving ? 'Saving...' : savedMsg || 'Save Profile'}
        </button>
      </div>

      <AvatarPickerModal
        isOpen={avatarPickerOpen}
        selectedUrl={profile.avatarUrl || avatarUrl || DEFAULT_AVATAR_URL}
        onSelect={async (nextUrl) => {
          setAvatarUrl(nextUrl);
          setStoredAvatarUrl(nextUrl);
          const nextProfile = { ...profile, avatarUrl: nextUrl };
          setProfile(nextProfile);
          await handleSave(nextProfile);
        }}
        onClose={() => setAvatarPickerOpen(false)}
      />
    </PortalShell>
  );
}
