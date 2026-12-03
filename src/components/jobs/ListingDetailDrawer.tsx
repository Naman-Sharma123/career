'use client';

import React, { useState } from 'react';
import { X, MapPin, Briefcase, Clock, CheckCircle2 } from 'lucide-react';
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
    }, 500);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 13px',
    borderRadius: '10px',
    border: '1px solid #D2D6CE',
    backgroundColor: '#FFFFFF',
    color: '#171B18',
    fontSize: '0.92rem',
    outline: 'none',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(11, 13, 14, 0.55)',
        backdropFilter: 'blur(6px)',
        animation: 'fadeInOverlay 0.18s ease',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '640px',
          height: '100%',
          backgroundColor: '#FFFFFF',
          borderLeft: '1px solid #E5E7E1',
          overflowY: 'auto',
          padding: '28px',
          color: '#171B18',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '16px',
            paddingBottom: '18px',
            borderBottom: '1px solid #E5E7E1',
            marginBottom: '22px',
          }}
        >
          <div>
            <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600, textTransform: 'uppercase' }}>
              {isJob ? 'Job Specification' : 'Internship Track'}
            </span>
            <h2 className="sig-display" style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.02em', marginTop: '4px', color: '#171B18' }}>
              {listing.title}
            </h2>
            <div style={{ fontSize: '0.96rem', color: '#555E57', fontWeight: 600, marginTop: '2px' }}>
              {listing.company}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              border: '1px solid #E5E7E1',
              backgroundColor: '#FAFAF7',
              color: '#555E57',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '22px' }}>
          <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 10px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#171B18' }}>
            <MapPin size={13} /> {listing.location} · {listing.workMode}
          </span>
          <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 10px', borderRadius: '7px', backgroundColor: '#C5FF65', color: '#171B18', fontWeight: 700 }}>
            {isJob ? job.salary : intern.stipend}
          </span>
          <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 10px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#555E57' }}>
            {isJob ? <Briefcase size={13} /> : <Clock size={13} />}
            {isJob ? job.experience : intern.duration}
          </span>
        </div>

        <div style={{ marginBottom: '22px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px', color: '#171B18' }}>Overview</h3>
          <p style={{ fontSize: '0.96rem', color: '#555E57', lineHeight: 1.7 }}>{listing.description}</p>
        </div>

        {listing.skills?.length > 0 && (
          <div style={{ marginBottom: '22px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px', color: '#171B18' }}>Skills</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {listing.skills.map((s) => (
                <span
                  key={s}
                  style={{
                    fontSize: '0.82rem',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    backgroundColor: '#F5F4EF',
                    border: '1px solid #E5E7E1',
                    color: '#171B18',
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        <div
          style={{
            marginTop: '28px',
            padding: '22px',
            backgroundColor: '#F5F4EF',
            border: '1px solid #E5E7E1',
            borderRadius: '14px',
          }}
        >
          {applied ? (
            <div style={{ textAlign: 'center', padding: '16px 8px' }}>
              <CheckCircle2 size={32} color="#15803D" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px', color: '#171B18' }}>Application submitted</div>
              <p style={{ fontSize: '0.9rem', color: '#555E57' }}>
                Your profile has been sent to {listing.company}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '4px', color: '#171B18' }}>Quick Apply</div>
              <input
                type="text"
                required
                placeholder="Full name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                style={inputStyle}
              />
              <input
                type="email"
                required
                placeholder="Email address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={inputStyle}
              />
              <input
                type="url"
                placeholder="Portfolio / LinkedIn / GitHub URL"
                value={formData.portfolioUrl}
                onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                style={inputStyle}
              />
              <textarea
                rows={3}
                placeholder="Short note (optional)"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                style={{ ...inputStyle, resize: 'vertical' }}
              />
              <button
                type="submit"
                disabled={formSubmitted}
                className="sig-btn-primary"
                style={{ padding: '12px 16px', fontSize: '0.94rem' }}
              >
                {formSubmitted ? 'Submitting...' : 'Submit application →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
