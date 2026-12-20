'use client';

import React, { useEffect, useMemo, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  FileText,
  Code2,
  Lock,
  Sparkles,
  Printer,
  Save,
  Download,
  ScanSearch,
  Plus,
  Check,
} from 'lucide-react';
import PortalShell from '@/components/portal/PortalShell';
import JourneyBar from '@/components/portal/JourneyBar';
import TemplateResumePreview from '@/components/portal/TemplateResumePreview';
import LatexEditorWorkspace from '@/components/portal/LatexEditorWorkspace';
import { useAuth } from '@/components/authentations';
import {
  getJourneyFlags,
  loadApplications,
  loadProfile,
  loadResumes,
  saveResume,
  setJourneyFlag,
} from '@/lib/career-client';
import {
  RESUME_TEMPLATES,
  profileToLatex,
  profileToResumeData,
  resumeDataToPlainText,
} from '@/lib/resume-templates';
import { analyzeResumeAgainstJob } from '@/lib/ats-engine';
import {
  createEmptyProfile,
  createSampleProfile,
  type ResumeData,
  type ResumeTemplateId,
  type StoredResume,
  type UserProfile,
} from '@/lib/career-types';

function ResumeStudioContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const initialMode = searchParams.get('mode') === 'latex' ? 'latex' : 'template';
  const paramTitle = searchParams.get('targetTitle') || '';
  const paramCompany = searchParams.get('company') || '';
  const paramJd = searchParams.get('jd') || '';
  const paramResumeId = searchParams.get('resumeId') || '';

  const [mode, setMode] = useState<'template' | 'latex'>(initialMode);
  const [templateId, setTemplateId] = useState<ResumeTemplateId>('minimal-exec');
  const [profile, setProfile] = useState<UserProfile>(createEmptyProfile());
  const [resumes, setResumes] = useState<StoredResume[]>([]);
  const [appCount, setAppCount] = useState(0);
  const [resumeTitle, setResumeTitle] = useState(
    paramTitle ? `${paramTitle} Resume` : 'Primary Resume'
  );
  const [resumeData, setResumeData] = useState<ResumeData>(() =>
    profileToResumeData(createSampleProfile())
  );
  const [latexCode, setLatexCode] = useState<string>(() =>
    profileToLatex(createSampleProfile())
  );
  const [targetJobTitle, setTargetJobTitle] = useState(paramTitle);
  const [targetCompany, setTargetCompany] = useState(paramCompany);
  const [jobDescription, setJobDescription] = useState(paramJd);
  const [showTailor, setShowTailor] = useState(Boolean(paramJd || paramTitle));
  const [saving, setSaving] = useState(false);
  const [savedLabel, setSavedLabel] = useState('');
  const [flags, setFlags] = useState<{ visitedAts?: boolean; visitedDiscover?: boolean }>({});
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    setJourneyFlag('visitedResume', true);
    setFlags(getJourneyFlags());
    const isAuth = Boolean(user);
    Promise.all([
      loadProfile(isAuth, user ? { name: user.name, email: user.email, phone: user.mobile } : undefined),
      loadResumes(isAuth),
      loadApplications(isAuth),
    ]).then(([p, r, a]) => {
      setProfile(p.profile);
      setResumes(r.resumes);
      setAppCount(a.applications.length);

      const matchedResume = paramResumeId
        ? r.resumes.find((item) => item.id === paramResumeId)
        : undefined;

      if (matchedResume) {
        setResumeTitle(matchedResume.title);
        if (matchedResume.resumeData) setResumeData(matchedResume.resumeData);
        if (matchedResume.latexCode) setLatexCode(matchedResume.latexCode);
        if (matchedResume.templateId) setTemplateId(matchedResume.templateId);
        if (matchedResume.mode === 'latex') setMode('latex');
      } else {
        const seed = p.profile.fullName ? p.profile : createSampleProfile(user?.id || 'guest');
        setResumeData(profileToResumeData(seed));
        setLatexCode(profileToLatex(seed));
      }
    });
  }, [user, paramResumeId]);

  const activePlainText = useMemo(
    () => (mode === 'template' ? resumeDataToPlainText(resumeData) : latexCode),
    [mode, resumeData, latexCode]
  );

  const liveAts = useMemo(
    () => analyzeResumeAgainstJob(activePlainText, jobDescription, targetJobTitle),
    [activePlainText, jobDescription, targetJobTitle]
  );

  const handleSaveTemplateResume = async () => {
    setSaving(true);
    try {
      const saved = await saveResume(
        {
          title: resumeTitle.trim() || 'Untitled Resume',
          mode: 'template',
          templateId,
          targetJobTitle: targetJobTitle || undefined,
          targetCompany: targetCompany || undefined,
          resumeData,
          plainText: resumeDataToPlainText(resumeData),
          atsScore: liveAts.overallScore,
          isDefault: resumes.length === 0,
        },
        Boolean(user)
      );
      setResumes((prev) => [saved.resume, ...prev.filter((r) => r.id !== saved.resume.id)]);
      setSavedLabel(saved.synced ? 'Saved to Cloud!' : 'Saved Locally!');
      setTimeout(() => setSavedLabel(''), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveLatexResume = async (compiledPlainText: string) => {
    setSaving(true);
    try {
      const saved = await saveResume(
        {
          title: resumeTitle.trim() || 'LaTeX Resume',
          mode: 'latex',
          targetJobTitle: targetJobTitle || undefined,
          targetCompany: targetCompany || undefined,
          latexCode,
          plainText: compiledPlainText || latexCode,
          atsScore: liveAts.overallScore,
          isDefault: resumes.length === 0,
        },
        Boolean(user)
      );
      setResumes((prev) => [saved.resume, ...prev.filter((r) => r.id !== saved.resume.id)]);
      setSavedLabel(saved.synced ? 'Saved to Cloud!' : 'Saved Locally!');
      setTimeout(() => setSavedLabel(''), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleInjectKeyword = (keyword: string) => {
    if (mode === 'template') {
      if (!resumeData.skills.some((s) => s.toLowerCase() === keyword.toLowerCase())) {
        setResumeData((prev) => ({ ...prev, skills: [...prev.skills, keyword] }));
      }
    } else {
      if (!latexCode.toLowerCase().includes(keyword.toLowerCase())) {
        setLatexCode((prev) =>
          prev.includes('\\textbf{Core Stack:}')
            ? prev.replace(/(\\textbf\{Core Stack:\}[^\n]*)/, `$1, ${keyword}`)
            : prev.replace('\\end{document}', `\n\\textbf{Added Skill:} ${keyword}\n\\end{document}`)
        );
      }
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([resumeDataToPlainText(resumeData)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resumeTitle || 'resume').toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const completed = {
    profile: Boolean(profile.fullName),
    resume: resumes.length > 0,
    ats: Boolean(flags.visitedAts),
    discover: Boolean(flags.visitedDiscover),
    applied: appCount > 0,
  };

  return (
    <PortalShell
      pageTitle="Resume Studio"
      pageSubtitle="Build with ATS-proven templates or write Overleaf-compatible LaTeX with live PDF preview."
      headerActions={
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pt-pill-tab ${showTailor ? 'active' : ''}`}
            onClick={() => setShowTailor((v) => !v)}
          >
            <Sparkles size={14} /> Tailor to Job
          </button>
          <Link href="/ats" className="pt-btn-dark" style={{ padding: '9px 16px', fontSize: '0.84rem' }}>
            <ScanSearch size={15} /> Full ATS Audit
          </Link>
        </div>
      }
    >
      <JourneyBar completed={completed} activeKey="resume" />

      {/* 2-Mode Switcher Card */}
      <div
        className="pt-card pt-no-print"
        style={{
          padding: '12px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '10px',
        }}
      >
        <button
          type="button"
          onClick={() => setMode('template')}
          style={{
            padding: '14px 18px',
            borderRadius: '18px',
            border: '2px solid',
            borderColor: mode === 'template' ? '#151714' : 'transparent',
            background: mode === 'template' ? '#E2FC55' : '#F7F6F1',
            color: '#151714',
            cursor: 'pointer',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <span
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FileText size={19} />
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Option 1 · Template Builder</div>
            <div style={{ fontSize: '0.78rem', color: '#3E433C' }}>
              3 ATS templates ready · 2 more coming soon
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMode('latex')}
          style={{
            padding: '14px 18px',
            borderRadius: '18px',
            border: '2px solid',
            borderColor: mode === 'latex' ? '#151714' : 'transparent',
            background: mode === 'latex' ? '#151714' : '#F7F6F1',
            color: mode === 'latex' ? '#FFFFFF' : '#151714',
            cursor: 'pointer',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <span
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: mode === 'latex' ? '#E2FC55' : '#FFFFFF',
              color: '#151714',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Code2 size={19} />
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Option 2 · LaTeX Editor (Overleaf Style)</div>
            <div style={{ fontSize: '0.78rem', color: mode === 'latex' ? '#C7CFC5' : '#525750' }}>
              Split-pane code, snippets, live A4 preview & .tex export
            </div>
          </div>
        </button>
      </div>

      {/* Tailoring Drawer */}
      {showTailor && (
        <div className="pt-card pt-no-print" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 700 }}>Tailor Resume for a Specific Job</h3>
              <p style={{ fontSize: '0.8rem', color: '#7F847C' }}>
                Paste the job description to get missing keywords and click any chip to inject it straight into your resume.
              </p>
            </div>
            <span
              className="sig-mono"
              style={{
                padding: '6px 12px',
                borderRadius: '999px',
                background: liveAts.overallScore >= 70 ? '#E2FC55' : '#FEE2E2',
                color: '#151714',
                fontWeight: 700,
                fontSize: '0.82rem',
              }}
            >
              Live ATS: {liveAts.overallScore}%
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
            <input
              className="pt-input"
              placeholder="Target Job Title (e.g. Senior React Engineer)"
              value={targetJobTitle}
              onChange={(e) => setTargetJobTitle(e.target.value)}
            />
            <input
              className="pt-input"
              placeholder="Target Company (optional)"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
            />
          </div>

          <textarea
            className="pt-textarea"
            rows={3}
            placeholder="Paste job description here to extract keywords..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />

          {liveAts.missingKeywords.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
              <span className="sig-mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: '#991B1B' }}>
                MISSING (click to add):
              </span>
              {liveAts.missingKeywords.slice(0, 12).map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => handleInjectKeyword(kw)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    border: '1px solid #F2B5AC',
                    background: '#FFF4F2',
                    color: '#991B1B',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={12} /> {kw}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE 1: TEMPLATE BUILDER */}
      {mode === 'template' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Template Gallery (3 Working + 2 Coming Soon) */}
          <div className="pt-no-print" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            {RESUME_TEMPLATES.map((tpl) => {
              const selected = templateId === tpl.id && !tpl.comingSoon;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={tpl.comingSoon}
                  onClick={() => !tpl.comingSoon && setTemplateId(tpl.id)}
                  className="pt-card"
                  style={{
                    padding: '14px',
                    textAlign: 'left',
                    cursor: tpl.comingSoon ? 'not-allowed' : 'pointer',
                    opacity: tpl.comingSoon ? 0.7 : 1,
                    border: '2px solid',
                    borderColor: selected ? '#151714' : '#E4E3DC',
                    background: selected ? '#F8FDE8' : '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span
                        className="sig-mono"
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          background: tpl.comingSoon ? '#EFECE3' : selected ? '#151714' : '#E2FC55',
                          color: tpl.comingSoon ? '#7F847C' : selected ? '#E2FC55' : '#151714',
                        }}
                      >
                        {tpl.comingSoon ? 'COMING SOON' : tpl.atsScore}
                      </span>
                      {tpl.comingSoon ? <Lock size={14} color="#7F847C" /> : selected ? <Check size={15} color="#151714" /> : null}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#151714' }}>{tpl.name}</div>
                    <p style={{ fontSize: '0.76rem', color: '#61665F', marginTop: '3px', lineHeight: 1.4 }}>
                      {tpl.tagline}
                    </p>
                  </div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#7F847C' }}>
                    {tpl.bestFor}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action Bar */}
          <div className="pt-card pt-no-print" style={{ padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
            <input
              className="pt-input"
              value={resumeTitle}
              onChange={(e) => setResumeTitle(e.target.value)}
              placeholder="Resume title"
              style={{ maxWidth: '280px', padding: '8px 12px', fontWeight: 600 }}
            />
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="pt-pill-tab"
                onClick={() => setResumeData(profileToResumeData(profile.fullName ? profile : createSampleProfile()))}
              >
                Sync from Profile
              </button>
              <button type="button" className="pt-pill-tab" onClick={handleDownloadTxt}>
                <Download size={14} /> TXT
              </button>
              <button type="button" className="pt-pill-tab" onClick={() => window.print()}>
                <Printer size={14} /> Export PDF
              </button>
              <button
                type="button"
                className="pt-btn-lime"
                onClick={handleSaveTemplateResume}
                disabled={saving}
              >
                <Save size={15} /> {saving ? 'Saving...' : savedLabel || 'Save to Vault'}
              </button>
            </div>
          </div>

          {/* Editor + Live Preview */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
              gap: '16px',
              alignItems: 'start',
            }}
          >
            {/* Left Form */}
            <div className="pt-card pt-no-print" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 style={{ fontSize: '0.96rem', fontWeight: 700 }}>Edit Resume Content</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input
                  className="pt-input"
                  placeholder="Full Name"
                  value={resumeData.fullName}
                  onChange={(e) => setResumeData({ ...resumeData, fullName: e.target.value })}
                />
                <input
                  className="pt-input"
                  placeholder="Headline"
                  value={resumeData.headline}
                  onChange={(e) => setResumeData({ ...resumeData, headline: e.target.value })}
                />
                <input
                  className="pt-input"
                  placeholder="Email"
                  value={resumeData.email}
                  onChange={(e) => setResumeData({ ...resumeData, email: e.target.value })}
                />
                <input
                  className="pt-input"
                  placeholder="Phone"
                  value={resumeData.phone}
                  onChange={(e) => setResumeData({ ...resumeData, phone: e.target.value })}
                />
              </div>
              <input
                className="pt-input"
                placeholder="Location"
                value={resumeData.location}
                onChange={(e) => setResumeData({ ...resumeData, location: e.target.value })}
              />
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: '4px' }}>Summary</label>
                <textarea
                  className="pt-textarea"
                  rows={3}
                  value={resumeData.summary}
                  onChange={(e) => setResumeData({ ...resumeData, summary: e.target.value })}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: '4px' }}>Skills</label>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                  <input
                    className="pt-input"
                    placeholder="Add skill & press Enter"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && skillInput.trim()) {
                        e.preventDefault();
                        setResumeData({ ...resumeData, skills: [...resumeData.skills, skillInput.trim()] });
                        setSkillInput('');
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="pt-btn-dark"
                    style={{ padding: '8px 12px' }}
                    onClick={() => {
                      if (!skillInput.trim()) return;
                      setResumeData({ ...resumeData, skills: [...resumeData.skills, skillInput.trim()] });
                      setSkillInput('');
                    }}
                  >
                    Add
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {resumeData.skills.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        setResumeData({
                          ...resumeData,
                          skills: resumeData.skills.filter((x) => x !== s),
                        })
                      }
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        border: '1px solid #E4E3DC',
                        background: '#F7F6F1',
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {s} ×
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#7F847C' }}>
                Experience, projects, and education automatically sync from your{' '}
                <Link href="/profile" style={{ textDecoration: 'underline', fontWeight: 600, color: '#151714' }}>
                  Profile Portal
                </Link>
                .
              </div>
            </div>

            {/* Right Preview */}
            <div style={{ background: '#DFDDD5', padding: '16px', borderRadius: '20px', overflow: 'auto', maxHeight: '780px' }}>
              <TemplateResumePreview data={resumeData} templateId={templateId} />
            </div>
          </div>
        </div>
      ) : (
        /* MODE 2: OVERLEAF-STYLE LATEX EDITOR */
        <LatexEditorWorkspace
          code={latexCode}
          onChange={setLatexCode}
          onSave={handleSaveLatexResume}
          onResetFromProfile={() => setLatexCode(profileToLatex(profile.fullName ? profile : createSampleProfile()))}
          saving={saving}
          savedLabel={savedLabel}
          title={resumeTitle}
          onTitleChange={setResumeTitle}
        />
      )}
    </PortalShell>
  );
}

export default function ResumeStudioPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F2F1EB' }} />}>
      <ResumeStudioContent />
    </Suspense>
  );
}
