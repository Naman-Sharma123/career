'use client';

import React, { useState } from 'react';
import type { JobListing, InternshipListing } from '@/data/listingsData';

interface ListingDetailDrawerProps {
  listing: JobListing | InternshipListing | null;
  onClose: () => void;
  type: 'job' | 'internship';
}

export default function ListingDetailDrawer({ listing, onClose, type }: ListingDetailDrawerProps) {
  const [applied, setApplied] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    portfolioUrl: '',
    notes: '',
  });

  if (!listing) return null;

  const isJob = type === 'job';
  const job = listing as JobListing;
  const intern = listing as InternshipListing;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      setApplied(true);
    }, 600);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(9, 11, 28, 0.45)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        animation: 'fadeInOverlay 0.2s ease',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '680px',
          height: '100%',
          backgroundColor: '#ffffff',
          boxShadow: '-10px 0 40px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '24px 28px',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#ffffff',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: listing.logoColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '1.2rem',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                flexShrink: 0,
              }}
            >
              {listing.companyInitials}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.92rem', color: '#64748b', fontWeight: 500 }}>{listing.company}</span>
                <span style={{ color: '#cbd5e1' }}>•</span>
                <span style={{ fontSize: '0.86rem', color: '#246BE1', fontWeight: 600 }}>{listing.category}</span>
              </div>
              <h2 style={{ margin: 0, fontSize: '1.28rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em' }}>
                {listing.title}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '9999px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#64748b',
              fontSize: '1.2rem',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.color = '#0f172a';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f8fafc';
              e.currentTarget.style.color = '#64748b';
            }}
          >
            ✕
          </button>
        </div>

        {/* Drawer Scrollable Body */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}
        >
          {/* Key Facts Pill Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
              gap: '12px',
              backgroundColor: '#f8fafc',
              padding: '16px',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
            }}
          >
            <div>
              <div style={{ fontSize: '0.74rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>
                {isJob ? 'Compensation' : 'Stipend'}
              </div>
              <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                {isJob ? job.salary : intern.stipend}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.74rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Work Mode</div>
              <div style={{ fontSize: '0.94rem', fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>
                {listing.workMode} ({listing.location})
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.74rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>
                {isJob ? 'Experience' : 'Duration'}
              </div>
              <div style={{ fontSize: '0.94rem', fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>
                {isJob ? job.experience : intern.duration}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.74rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Applicants</div>
              <div style={{ fontSize: '0.94rem', fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>
                {listing.applicants} Applied
              </div>
            </div>
          </div>

          {/* Skills Required */}
          <div>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.92rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Required Stack & Tools
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {listing.skills.map((skill) => (
                <span
                  key={skill}
                  style={{
                    backgroundColor: '#eff6ff',
                    color: '#1d4ed8',
                    border: '1px solid #bfdbfe',
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Overview */}
          <div>
            <h4 style={{ margin: '0 0 8px', fontSize: '0.92rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Role Overview
            </h4>
            <p style={{ margin: 0, fontSize: '0.96rem', lineHeight: 1.6, color: '#475569' }}>
              {listing.description}
            </p>
          </div>

          {/* Responsibilities */}
          <div>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.92rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Key Responsibilities
            </h4>
            <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {listing.responsibilities.map((r, i) => (
                <li key={i} style={{ fontSize: '0.94rem', color: '#475569', lineHeight: 1.5 }}>
                  {r}
                </li>
              ))}
            </ul>
          </div>

          {/* Requirements */}
          <div>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.92rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Candidate Profile & Requirements
            </h4>
            <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {listing.requirements.map((r, i) => (
                <li key={i} style={{ fontSize: '0.94rem', color: '#475569', lineHeight: 1.5 }}>
                  {r}
                </li>
              ))}
            </ul>
          </div>

          {/* Perks & Benefits */}
          <div>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.92rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Benefits & Perks
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
              {listing.perks.map((perk, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: '#f8fafc',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.88rem',
                    color: '#334155',
                    fontWeight: 500,
                  }}
                >
                  <span style={{ color: '#10b981' }}>✓</span>
                  <span>{perk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* One-Click Apply Section */}
          <div
            style={{
              marginTop: '12px',
              padding: '24px',
              backgroundColor: '#f8fafc',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
            }}
          >
            {applied ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '24px',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '12px',
                  border: '1px solid #bbf7d0',
                }}
              >
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🎉</div>
                <h3 style={{ margin: '0 0 6px', color: '#166534', fontSize: '1.2rem', fontWeight: 700 }}>
                  Application Submitted!
                </h3>
                <p style={{ margin: 0, color: '#15803d', fontSize: '0.92rem' }}>
                  Your profile has been forwarded to the hiring team at <strong>{listing.company}</strong>. We will contact you at {formData.email || 'your email'}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                    Quick Apply for this Position
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 500 }}>
                    ⚡ Direct to {listing.company} Recruiters
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Navneet Singh"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Portfolio / GitHub / LinkedIn URL *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://github.com/username or https://linkedin.com/in/..."
                    value={formData.portfolioUrl}
                    onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.9rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Note to Hiring Manager (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Highlight what excites you about this role and key achievements..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.9rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                      fontFamily: 'inherit',
                      resize: 'vertical',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={formSubmitted}
                  style={{
                    marginTop: '4px',
                    backgroundColor: '#171A40',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '12px 20px',
                    fontSize: '0.98rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(23, 26, 64, 0.25)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#246BE1')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#171A40')}
                >
                  {formSubmitted ? 'Submitting Application...' : `Submit Application to ${listing.company}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
