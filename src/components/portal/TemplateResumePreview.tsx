'use client';

import React from 'react';
import type { ResumeData, ResumeTemplateId } from '@/lib/career-types';

export default function TemplateResumePreview({
  data,
  templateId,
}: {
  data: ResumeData;
  templateId: ResumeTemplateId;
}) {
  const contacts = [
    data.email,
    data.phone,
    data.location,
    data.linkedinUrl?.replace(/^https?:\/\/(www\.)?/, ''),
    data.githubUrl?.replace(/^https?:\/\/(www\.)?/, ''),
    data.portfolioUrl?.replace(/^https?:\/\/(www\.)?/, ''),
  ].filter(Boolean);

  if (templateId === 'modern-tech') {
    return (
      <div
        className="pt-print-area"
        style={{
          background: '#FFFFFF',
          color: '#141714',
          padding: '32px 36px',
          borderRadius: '10px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.09)',
          fontFamily: 'var(--font-sans)',
          fontSize: '12.5px',
          lineHeight: 1.48,
          minHeight: '720px',
          maxWidth: '794px',
          margin: '0 auto',
          borderTop: '6px solid #141714',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', paddingBottom: '14px', borderBottom: '2px solid #C5FF65' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
              {data.fullName}
            </h1>
            <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#4D7C0F', marginTop: '3px' }}>
              {data.headline}
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '11.2px', color: '#4B5563', lineHeight: 1.55 }}>
            {contacts.slice(0, 4).map((c, i) => (
              <div key={i}>{c}</div>
            ))}
          </div>
        </div>

        {data.summary && (
          <section style={{ marginTop: '14px' }}>
            <h2 style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#141714', marginBottom: '5px' }}>
              Profile Summary
            </h2>
            <p style={{ color: '#374151', fontSize: '12px' }}>{data.summary}</p>
          </section>
        )}

        {data.skills.length > 0 && (
          <section style={{ marginTop: '14px' }}>
            <h2 style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#141714', marginBottom: '6px' }}>
              Core Stack
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
              {data.skills.map((s) => (
                <span
                  key={s}
                  style={{
                    padding: '2.5px 9px',
                    borderRadius: '6px',
                    background: '#F3F4F6',
                    border: '1px solid #E5E7EB',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#111827',
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </section>
        )}

        {data.experience.length > 0 && (
          <section style={{ marginTop: '16px' }}>
            <h2 style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#141714', marginBottom: '8px' }}>
              Experience
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <div>
                      <strong style={{ fontSize: '13px' }}>{exp.role}</strong>
                      <span style={{ color: '#4B5563' }}> · {exp.company}</span>
                    </div>
                    <span style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  {exp.summary && <p style={{ fontSize: '11.6px', color: '#4B5563', marginTop: '2px' }}>{exp.summary}</p>}
                  {exp.highlights.filter(Boolean).length > 0 && (
                    <ul style={{ margin: '4px 0 0 16px', fontSize: '11.6px', color: '#1F2937' }}>
                      {exp.highlights.filter(Boolean).map((h, i) => (
                        <li key={i} style={{ marginBottom: '2px' }}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.projects.length > 0 && (
          <section style={{ marginTop: '16px' }}>
            <h2 style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#141714', marginBottom: '8px' }}>
              Selected Projects
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.projects.map((p) => (
                <div key={p.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <div>
                      <strong style={{ fontSize: '12.5px' }}>{p.name}</strong>
                      {p.techStack && <span style={{ color: '#6B7280', fontSize: '11.3px' }}> | {p.techStack}</span>}
                    </div>
                    <span style={{ fontSize: '11px', color: '#6B7280' }}>{p.date}</span>
                  </div>
                  {p.summary && <p style={{ fontSize: '11.5px', color: '#4B5563', marginTop: '2px' }}>{p.summary}</p>}
                  {p.highlights.filter(Boolean).length > 0 && (
                    <ul style={{ margin: '3px 0 0 16px', fontSize: '11.5px', color: '#1F2937' }}>
                      {p.highlights.filter(Boolean).map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.education.length > 0 && (
          <section style={{ marginTop: '16px' }}>
            <h2 style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#141714', marginBottom: '6px' }}>
              Education
            </h2>
            {data.education.map((ed) => (
              <div key={ed.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '5px' }}>
                <div>
                  <strong>{ed.institution}</strong>
                  <div style={{ fontSize: '11.5px', color: '#4B5563' }}>
                    {ed.degree} in {ed.field} {ed.gpa ? `· GPA ${ed.gpa}` : ''}
                  </div>
                </div>
                <span style={{ fontSize: '11px', color: '#6B7280', whiteSpace: 'nowrap' }}>
                  {ed.startYear} – {ed.endYear}
                </span>
              </div>
            ))}
          </section>
        )}
      </div>
    );
  }

  if (templateId === 'editorial-clean') {
    return (
      <div
        className="pt-print-area"
        style={{
          background: '#FFFEFB',
          color: '#1A1C1A',
          padding: '38px 42px',
          borderRadius: '10px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.09)',
          fontFamily: 'var(--font-sans)',
          fontSize: '12.5px',
          lineHeight: 1.5,
          minHeight: '720px',
          maxWidth: '794px',
          margin: '0 auto',
        }}
      >
        <div style={{ marginBottom: '18px' }}>
          <h1
            className="sig-editorial"
            style={{ fontSize: '34px', fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.05 }}
          >
            {data.fullName}
          </h1>
          <div style={{ fontSize: '13px', color: '#555E57', marginTop: '4px', fontStyle: 'italic' }}>
            {data.headline}
          </div>
          <div style={{ fontSize: '11px', color: '#737B75', marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {contacts.map((c, i) => (
              <span key={i}>{c}</span>
            ))}
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #D8DCD4', margin: '12px 0' }} />

        {data.summary && (
          <section style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '16px', marginBottom: '16px' }}>
            <div className="sig-mono" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#737B75', paddingTop: '2px' }}>
              Summary
            </div>
            <p style={{ fontSize: '12px', color: '#2F362F' }}>{data.summary}</p>
          </section>
        )}

        {data.experience.length > 0 && (
          <section style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '16px', marginBottom: '16px' }}>
            <div className="sig-mono" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#737B75', paddingTop: '2px' }}>
              Experience
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <strong className="sig-editorial" style={{ fontSize: '14.5px', fontWeight: 600 }}>
                      {exp.role}, {exp.company}
                    </strong>
                    <span className="sig-mono" style={{ fontSize: '10.5px', color: '#737B75' }}>
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  {exp.summary && <p style={{ fontSize: '11.6px', color: '#555E57', marginTop: '2px' }}>{exp.summary}</p>}
                  {exp.highlights.filter(Boolean).length > 0 && (
                    <ul style={{ margin: '4px 0 0 15px', fontSize: '11.5px', color: '#2B302B' }}>
                      {exp.highlights.filter(Boolean).map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.projects.length > 0 && (
          <section style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '16px', marginBottom: '16px' }}>
            <div className="sig-mono" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#737B75', paddingTop: '2px' }}>
              Projects
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.projects.map((p) => (
                <div key={p.id}>
                  <strong style={{ fontSize: '12.5px' }}>{p.name}</strong>
                  <span style={{ fontSize: '11px', color: '#737B75' }}> — {p.techStack}</span>
                  {p.summary && <p style={{ fontSize: '11.5px', color: '#4B5563', marginTop: '2px' }}>{p.summary}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.education.length > 0 && (
          <section style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '16px', marginBottom: '16px' }}>
            <div className="sig-mono" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#737B75', paddingTop: '2px' }}>
              Education
            </div>
            <div>
              {data.education.map((ed) => (
                <div key={ed.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>
                    <strong>{ed.institution}</strong> — {ed.degree} in {ed.field}
                    {ed.gpa ? ` (${ed.gpa})` : ''}
                  </span>
                  <span className="sig-mono" style={{ fontSize: '10.5px', color: '#737B75' }}>
                    {ed.startYear}–{ed.endYear}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills.length > 0 && (
          <section style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '16px' }}>
            <div className="sig-mono" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#737B75', paddingTop: '2px' }}>
              Skills
            </div>
            <div style={{ fontSize: '12px', color: '#2F362F' }}>{data.skills.join(' · ')}</div>
          </section>
        )}
      </div>
    );
  }

  // Default: minimal-exec (classic FAANG ATS single-column)
  return (
    <div className="tex-paper pt-print-area">
      <div className="tex-center">
        <h1 className="tex-name tex-sc">{data.fullName}</h1>
        <div className="tex-subhead">
          {data.headline}
          {data.location ? ` · ${data.location}` : ''}
        </div>
        <div className="tex-subhead">{contacts.join(' | ')}</div>
      </div>

      {data.summary && (
        <>
          <h2 className="tex-section">Summary</h2>
          <p className="tex-para">{data.summary}</p>
        </>
      )}

      {data.education.length > 0 && (
        <>
          <h2 className="tex-section">Education</h2>
          {data.education.map((ed) => (
            <div key={ed.id} className="tex-entry">
              <div className="tex-row">
                <strong>{ed.institution}</strong>
                <span>{ed.location}</span>
              </div>
              <div className="tex-row tex-row-sub">
                <em>
                  {ed.degree} in {ed.field}
                  {ed.gpa ? ` — GPA: ${ed.gpa}` : ''}
                </em>
                <em>
                  {ed.startYear} – {ed.endYear}
                </em>
              </div>
            </div>
          ))}
        </>
      )}

      {data.experience.length > 0 && (
        <>
          <h2 className="tex-section">Experience</h2>
          {data.experience.map((exp) => (
            <div key={exp.id} className="tex-entry">
              <div className="tex-row">
                <strong>{exp.role}</strong>
                <span>
                  {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                </span>
              </div>
              <div className="tex-row tex-row-sub">
                <em>{exp.company}</em>
                <em>{exp.location || exp.workMode}</em>
              </div>
              {(exp.highlights.filter(Boolean).length > 0 || exp.summary) && (
                <ul className="tex-list">
                  {(exp.highlights.filter(Boolean).length > 0
                    ? exp.highlights.filter(Boolean)
                    : [exp.summary]
                  ).map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </>
      )}

      {data.projects.length > 0 && (
        <>
          <h2 className="tex-section">Projects</h2>
          {data.projects.map((p) => (
            <div key={p.id} className="tex-entry">
              <div className="tex-row">
                <span>
                  <strong>{p.name}</strong>
                  {p.techStack ? ` | ` : ''}
                  <em>{p.techStack}</em>
                </span>
                <span>{p.date}</span>
              </div>
              <ul className="tex-list">
                {(p.highlights.filter(Boolean).length > 0
                  ? p.highlights.filter(Boolean)
                  : [p.summary]
                )
                  .filter(Boolean)
                  .map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
              </ul>
            </div>
          ))}
        </>
      )}

      {data.skills.length > 0 && (
        <>
          <h2 className="tex-section">Technical Skills</h2>
          <p className="tex-para">
            <strong>Core Stack:</strong> {data.skills.join(', ')}
          </p>
        </>
      )}
    </div>
  );
}
