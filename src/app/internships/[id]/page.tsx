'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Bookmark, Share2, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import type { InternshipListing } from '@/data/listingsData';
import { fetchLiveJobById } from '@/lib/api';
import { useAuth } from '@/components/authentations';

export default function InternshipDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { user, isJobSaved, toggleSaveJob, openAuthModal } = useAuth();

  const [internship, setInternship] = useState<InternshipListing | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    college: '',
    graduationYear: '2026',
    portfolioUrl: '',
    notes: '',
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const live = await fetchLiveJobById(id);
        if (mounted && live) {
          setInternship({
            id: live.id,
            title: live.title.toLowerCase().includes('intern') ? live.title : `${live.title} Intern`,
            company: live.company,
            companyInitials: live.companyInitials,
            logoColor: live.logoColor,
            category: live.category,
            location: live.location,
            workMode: live.workMode,
            duration: '6 Months',
            stipend: live.salary && !live.salary.includes('/ yr') ? live.salary : '₹35,000 - ₹55,000 / month',
            stipendMin: 35000,
            eligibility: 'Pre-final & Final Year Students',
            skills: live.skills,
            postedDate: live.postedDate,
            applicants: live.applicants,
            featured: live.featured,
            cohort: 'Summer 2026 Cohort',
            description: live.description,
            responsibilities: live.responsibilities,
            requirements: live.requirements,
            perks: live.perks,
          });
        }
      } catch (err) {
        console.error('Failed to load internship details:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleBookmark = async () => {
    if (!internship) return;
    if (!user) {
      openAuthModal('login');
      return;
    }
    await toggleSaveJob(internship.id);
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const bookmarked = internship ? isJobSaved(internship.id) : false;

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 13px',
    borderRadius: '10px',
    border: '1px solid #D2D6CE',
    backgroundColor: '#FAFAF7',
    color: '#171B18',
    fontSize: '0.92rem',
    outline: 'none',
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
        <Header />
        <main style={{ flex: 1, maxWidth: '1120px', width: '100%', margin: '0 auto', padding: '48px 24px' }}>
          <div className="sig-skeleton" style={{ width: '180px', height: '16px', marginBottom: '24px' }} />
          <div className="sig-skeleton" style={{ width: '60%', height: '38px', marginBottom: '16px' }} />
          <div className="sig-skeleton" style={{ width: '100%', height: '260px' }} />
        </main>
        <Footer />
      </div>
    );
  }

  if (!internship) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F5F4EF', color: '#171B18' }}>
        <Header />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center' }}>
          <div>
            <h1 className="sig-display" style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '8px', color: '#171B18' }}>
              Internship not found
            </h1>
            <Link href="/internships" className="sig-btn-primary" style={{ display: 'inline-block', padding: '11px 20px', fontSize: '0.9rem', marginTop: '10px' }}>
              Back to Internships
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
            onClick={() => router.push('/internships')}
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
            <ArrowLeft size={16} /> Back to Internships
          </button>
        </div>

        <div
          className="sig-two-col"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 390px',
            gap: '28px',
            alignItems: 'start',
          }}
        >
          {/* Left Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7E1',
                borderRadius: '16px',
                padding: '32px',
                boxShadow: '0 1px 3px rgba(23,27,24,0.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '11px',
                      backgroundColor: '#0B0D0E',
                      color: '#C5FF65',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                    }}
                  >
                    {internship.companyInitials}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: '#171B18' }}>{internship.company}</div>
                    <div className="sig-mono" style={{ fontSize: '0.8rem', color: '#555E57' }}>
                      {internship.cohort}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleBookmark}
                    className="sig-btn-secondary"
                    style={{
                      padding: '8px 12px',
                      fontSize: '0.82rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      backgroundColor: bookmarked ? '#C5FF65' : '#FFFFFF',
                      borderColor: bookmarked ? '#171B18' : '#D2D6CE',
                    }}
                  >
                    <Bookmark size={14} fill={bookmarked ? '#171B18' : 'none'} /> {bookmarked ? 'Saved' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="sig-btn-secondary"
                    style={{ padding: '8px 12px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <Share2 size={14} /> {copied ? 'Copied' : 'Share'}
                  </button>
                </div>
              </div>

              <h1 className="sig-display" style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.4rem)', fontWeight: 700, letterSpacing: '-0.03em', color: '#171B18', marginBottom: '16px' }}>
                {internship.title}
              </h1>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 11px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#171B18' }}>
                  <MapPin size={14} /> {internship.location} ({internship.workMode})
                </span>
                <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 11px', borderRadius: '7px', backgroundColor: '#FAFAF7', border: '1px solid #E5E7E1', display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#555E57' }}>
                  <Clock size={14} /> {internship.duration}
                </span>
                <span className="sig-mono" style={{ fontSize: '0.82rem', padding: '5px 11px', borderRadius: '7px', backgroundColor: '#C5FF65', color: '#171B18', fontWeight: 700 }}>
                  {internship.stipend}
                </span>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7E1',
                borderRadius: '16px',
                padding: '32px',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                boxShadow: '0 1px 3px rgba(23,27,24,0.04)',
              }}
            >
              <div>
                <h2 className="sig-display" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#171B18', marginBottom: '12px' }}>
                  Track Overview
                </h2>
                <p style={{ fontSize: '1rem', color: '#171B18', lineHeight: 1.75, whiteSpace: 'pre-line' }}>
                  {internship.description}
                </p>
              </div>

              {internship.skills?.length > 0 && (
                <div>
                  <h3 className="sig-display" style={{ fontSize: '1.12rem', fontWeight: 700, color: '#171B18', marginBottom: '12px' }}>
                    Skills
                  </h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {internship.skills.map((s) => (
                      <span
                        key={s}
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
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Application Form */}
          <aside
            style={{
              position: 'sticky',
              top: '84px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7E1',
              borderRadius: '16px',
              padding: '26px',
              boxShadow: '0 4px 20px rgba(23,27,24,0.05)',
            }}
          >
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '24px 10px' }}>
                <CheckCircle2 size={36} color="#15803D" style={{ margin: '0 auto 10px' }} />
                <h3 className="sig-display" style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '6px', color: '#171B18' }}>
                  Application submitted
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#555E57' }}>
                  Your internship application for {internship.company} has been recorded.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <span className="sig-mono" style={{ fontSize: '0.75rem', color: '#555E57', fontWeight: 600, textTransform: 'uppercase' }}>
                  Cohort Application
                </span>
                <h2 className="sig-display" style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '4px', color: '#171B18' }}>
                  Apply for this track
                </h2>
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
                  type="tel"
                  required
                  placeholder="Phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={inputStyle}
                />
                <input
                  type="text"
                  placeholder="University / College"
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  style={inputStyle}
                />
                <input
                  type="url"
                  placeholder="Portfolio / GitHub URL"
                  value={formData.portfolioUrl}
                  onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                  style={inputStyle}
                />
                <textarea
                  rows={3}
                  placeholder="Why are you interested in this role?"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
                <button type="submit" className="sig-btn-primary" style={{ padding: '12px 16px', fontSize: '0.94rem', marginTop: '4px' }}>
                  Submit application →
                </button>
              </form>
            )}
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
