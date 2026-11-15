'use client';

import React, { useState, useMemo, useRef } from 'react';

export interface FresherJob {
  id: string;
  title: string;
  org: string;
  logoType: 'wns' | 'lenskart' | 'naturals' | 'nimbus' | 'fernpath' | 'wave' | 'sable';
  location: string;
  salary: string;
  tag: string;
  categories: string[];
  activelyHiring: boolean;
  skills: string[];
  posted: string;
  applicants: number;
}

const ALL_FRESHER_JOBS: FresherJob[] = [
  {
    id: 'fj-1',
    title: 'Associate - Back Office (Shipping & Logistics)',
    org: 'WNS Global Services Private Limited',
    logoType: 'wns',
    location: 'Pune',
    salary: '₹ 2,74,000 /year',
    tag: 'Full-time',
    categories: ['Big brands', 'Engineering'],
    activelyHiring: true,
    skills: ['Logistics', 'Documentation', 'Back Office', 'Excel'],
    posted: '1d ago',
    applicants: 342,
  },
  {
    id: 'fj-2',
    title: 'Associate - Data Entry',
    org: 'WNS Global Services Private Limited',
    logoType: 'wns',
    location: 'Nashik',
    salary: '₹ 2,38,000 /year',
    tag: 'Full-time',
    categories: ['Big brands', 'Work from home', 'Part-time'],
    activelyHiring: true,
    skills: ['Data Entry', 'MS Office', 'Typing', 'Speed & Accuracy'],
    posted: 'Just now',
    applicants: 520,
  },
  {
    id: 'fj-3',
    title: 'Business Development Executive',
    org: 'Naturals Salon Private Limited',
    logoType: 'naturals',
    location: 'Bangalore',
    salary: '₹ 2,00,000 - 3,60,000 /year',
    tag: 'Full-time',
    categories: ['Big brands', 'MBA'],
    activelyHiring: true,
    skills: ['Client Relations', 'Sales Strategy', 'Communication', 'B2B'],
    posted: '2d ago',
    applicants: 189,
  },
  {
    id: 'fj-4',
    title: 'Sales Associate',
    org: 'Lenskart',
    logoType: 'lenskart',
    location: 'Chennai',
    salary: '₹ 3,00,000 - 3,50,000 /year',
    tag: 'Full-time',
    categories: ['Big brands', 'MBA'],
    activelyHiring: true,
    skills: ['Retail Sales', 'Customer Experience', 'Product Consulting'],
    posted: '3d ago',
    applicants: 467,
  },
  {
    id: 'fj-5',
    title: 'Junior UI/UX Designer',
    org: 'Fernpath Studio',
    logoType: 'fernpath',
    location: 'Remote',
    salary: '₹ 3,20,000 - 4,80,000 /year',
    tag: 'Remote',
    categories: ['Design', 'Work from home'],
    activelyHiring: true,
    skills: ['Figma', 'Prototyping', 'Design Systems', 'Wireframing'],
    posted: '1d ago',
    applicants: 612,
  },
  {
    id: 'fj-6',
    title: 'Junior Data Analyst / Scientist',
    org: 'Nimbus Analytics',
    logoType: 'nimbus',
    location: 'Bengaluru',
    salary: '₹ 4,50,000 - 6,00,000 /year',
    tag: 'Full-time',
    categories: ['Data Science', 'Engineering'],
    activelyHiring: true,
    skills: ['Python', 'SQL', 'Data Visualization', 'Pandas'],
    posted: 'Today',
    applicants: 890,
  },
  {
    id: 'fj-7',
    title: 'Digital Media & Content Specialist',
    org: 'Wave Media Labs',
    logoType: 'wave',
    location: 'Mumbai',
    salary: '₹ 2,80,000 - 3,80,000 /year',
    tag: 'Full-time',
    categories: ['Media', 'Work from home'],
    activelyHiring: true,
    skills: ['Content Writing', 'Social Media', 'Canva', 'Storytelling'],
    posted: '4d ago',
    applicants: 275,
  },
  {
    id: 'fj-8',
    title: 'Graduate Trainee Engineer',
    org: 'Sable Systems',
    logoType: 'sable',
    location: 'Hyderabad',
    salary: '₹ 4,00,000 /year',
    tag: 'Full-time',
    categories: ['Engineering', 'Big brands'],
    activelyHiring: true,
    skills: ['Java', 'Cloud Foundations', 'Algorithms', 'Git'],
    posted: 'Yesterday',
    applicants: 430,
  },
];

const CATEGORIES = [
  'Big brands',
  'Work from home',
  'Part-time',
  'MBA',
  'Engineering',
  'Media',
  'Design',
  'Data Science',
];

// Vector Logo Renderer with modern SaaS aesthetics
function CompanyLogo({ type }: { type: FresherJob['logoType'] }) {
  switch (type) {
    case 'wns':
      return (
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2px',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
            flexShrink: 0,
          }}
        >
          <span style={{ fontWeight: 900, fontSize: '0.82rem', letterSpacing: '-0.03em', color: '#0f172a', lineHeight: 1 }}>
            WNS
          </span>
          <span style={{ fontSize: '0.42rem', color: '#64748b', fontWeight: 700, letterSpacing: '0.04em', marginTop: '2px', textTransform: 'uppercase' }}>
            GLOBAL
          </span>
        </div>
      );

    case 'lenskart':
      return (
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2px',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
            flexShrink: 0,
          }}
        >
          <svg width="24" height="12" viewBox="0 0 32 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="24" cy="8" r="6" stroke="#0f172a" strokeWidth="2.5" />
            <path d="M14 8h4" stroke="#0f172a" strokeWidth="2.5" />
          </svg>
          <span style={{ fontSize: '0.45rem', fontWeight: 800, color: '#0f172a', marginTop: '2px', letterSpacing: '-0.02em' }}>
            lenskart
          </span>
        </div>
      );

    case 'naturals':
      return (
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: '#fff7ed',
            border: '1px solid #fed7aa',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2px',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
            flexShrink: 0,
          }}
        >
          <span style={{ color: '#ea580c', fontSize: '0.78rem', fontWeight: 900, fontStyle: 'italic', letterSpacing: '-0.03em' }}>
            naturals
          </span>
          <span style={{ fontSize: '0.38rem', color: '#16a34a', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            SALON
          </span>
        </div>
      );

    case 'nimbus':
      return (
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(2, 132, 199, 0.25)',
            color: '#ffffff',
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
          </svg>
        </div>
      );

    case 'fernpath':
      return (
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(139, 92, 246, 0.25)',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '0.85rem',
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
          </svg>
        </div>
      );

    case 'wave':
      return (
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(6, 182, 212, 0.25)',
            color: '#ffffff',
            flexShrink: 0,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 10v3" />
            <path d="M6 6v11" />
            <path d="M10 3v18" />
            <path d="M14 8v7" />
            <path d="M18 5v13" />
            <path d="M22 10v3" />
          </svg>
        </div>
      );

    case 'sable':
      return (
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.25)',
            color: '#ffffff',
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m21.12 6.4-6.05-4.06a2 2 0 0 0-2.17-.05L2.95 8.41a2 2 0 0 0-.95 1.7v5.82a2 2 0 0 0 .88 1.66l6.05 4.07a2 2 0 0 0 2.17.05l9.93-6.12a2 2 0 0 0 .97-1.7V9.73a2 2 0 0 0-.88-1.66Z" />
            <path d="m10 22 10-6.1" />
            <path d="M10 12v10" />
            <path d="m10 12-8-4.8" />
            <path d="m14 4.5-8.5 5.2" />
          </svg>
        </div>
      );

    default:
      return (
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            color: '#475569',
            fontSize: '0.82rem',
            flexShrink: 0,
          }}
        >
          CO
        </div>
      );
  }
}

interface FresherJobsSectionProps {
  onSelectJob?: (job: FresherJob) => void;
}

export default function FresherJobsSection({ onSelectJob }: FresherJobsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Big brands');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Mouse Drag-to-swipe state
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [initialScrollLeft, setInitialScrollLeft] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);

  const filteredJobs = useMemo(() => {
    return ALL_FRESHER_JOBS.filter((job) =>
      job.categories.includes(selectedCategory)
    );
  }, [selectedCategory]);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 340;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      setTimeout(checkScroll, 320);
    }
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    setHasMoved(false);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setInitialScrollLeft(scrollRef.current.scrollLeft);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.4;
    if (Math.abs(walk) > 5) {
      setHasMoved(true);
    }
    scrollRef.current.scrollLeft = initialScrollLeft - walk;
    checkScroll();
  };

  const onMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  return (
    <section
      style={{
        width: '100%',
        maxWidth: '1440px',
        margin: '0 auto',
        padding: '24px 28px 56px 28px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      {/* ── Section Header & Navigation Arrows ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <h2
          style={{
            fontSize: '2.35rem',
            fontWeight: 900,
            color: '#0f172a',
            letterSpacing: '-0.035em',
            margin: 0,
            lineHeight: 1.15,
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          Fresher Jobs
        </h2>

        {/* Carousel Swipe Arrow Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            aria-label="Previous jobs"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              color: canScrollLeft ? '#0f172a' : '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: canScrollLeft ? 'pointer' : 'not-allowed',
              opacity: canScrollLeft ? 1 : 0.4,
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
              transition: 'all 0.18s ease',
            }}
            onMouseEnter={(e) => {
              if (canScrollLeft) {
                e.currentTarget.style.backgroundColor = '#0f172a';
                e.currentTarget.style.color = '#ffffff';
                e.currentTarget.style.borderColor = '#0f172a';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.color = canScrollLeft ? '#0f172a' : '#94a3b8';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            aria-label="Next jobs"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              color: canScrollRight ? '#0f172a' : '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: canScrollRight ? 'pointer' : 'not-allowed',
              opacity: canScrollRight ? 1 : 0.4,
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
              transition: 'all 0.18s ease',
            }}
            onMouseEnter={(e) => {
              if (canScrollRight) {
                e.currentTarget.style.backgroundColor = '#0f172a';
                e.currentTarget.style.color = '#ffffff';
                e.currentTarget.style.borderColor = '#0f172a';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.color = canScrollRight ? '#0f172a' : '#94a3b8';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Category Filter Pills ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '2px',
          scrollbarWidth: 'none',
        }}
      >
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                if (scrollRef.current) {
                  scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                }
              }}
              style={{
                borderRadius: '999px',
                padding: '8px 18px',
                fontSize: '0.88rem',
                fontWeight: isActive ? 750 : 550,
                border: isActive ? '1px solid #0f172a' : '1px solid #e2e8f0',
                backgroundColor: isActive ? '#0f172a' : '#ffffff',
                color: isActive ? '#ffffff' : '#475569',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                boxShadow: isActive
                  ? '0 4px 12px rgba(15, 23, 42, 0.14)'
                  : '0 1px 3px rgba(15, 23, 42, 0.03)',
                transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#f8fafc';
                  e.currentTarget.style.borderColor = '#cbd5e1';
                  e.currentTarget.style.color = '#0f172a';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#ffffff';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.color = '#475569';
                }
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* ── Carousel Track with Subtle Container & Edge Fade ── */}
      <div style={{ position: 'relative', width: '100%' }}>
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUpOrLeave}
          onMouseLeave={onMouseUpOrLeave}
          style={{
            display: 'flex',
            gap: '18px',
            overflowX: 'auto',
            scrollSnapType: isDragging ? 'none' : 'x mandatory',
            scrollBehavior: isDragging ? 'auto' : 'smooth',
            paddingTop: '6px',
            paddingBottom: '16px',
            paddingLeft: '2px',
            paddingRight: '2px',
            scrollbarWidth: 'none',
            cursor: isDragging ? 'grabbing' : 'grab',
            userSelect: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                if (!hasMoved && onSelectJob) {
                  onSelectJob(job);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSelectJob) {
                  onSelectJob(job);
                }
              }}
              style={{
                width: '320px',
                minWidth: '320px',
                maxWidth: '320px',
                flexShrink: 0,
                scrollSnapAlign: 'start',
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '22px 20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
                boxShadow: '0 4px 18px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(15, 23, 42, 0.02)',
                border: '1px solid rgba(226, 232, 240, 0.9)',
                position: 'relative',
                transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease',
                cursor: 'pointer',
                boxSizing: 'border-box',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 18px 32px -8px rgba(15, 23, 42, 0.09), 0 4px 12px -2px rgba(15, 23, 42, 0.03)';
                e.currentTarget.style.borderColor = 'rgba(255, 119, 0, 0.45)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 18px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(15, 23, 42, 0.02)';
                e.currentTarget.style.borderColor = 'rgba(226, 232, 240, 0.9)';
              }}
            >
              {/* Top Row: Actively Hiring Badge & Applicants / Posted info */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '14px',
                  }}
                >
                  {job.activelyHiring ? (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '3px 9px',
                        backgroundColor: '#ecfdf5',
                        border: '1px solid #a7f3d0',
                        borderRadius: '999px',
                        color: '#059669',
                        fontSize: '0.72rem',
                        fontWeight: 750,
                        letterSpacing: '0.02em',
                      }}
                    >
                      <span
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor: '#10b981',
                          display: 'inline-block',
                          boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.2)',
                        }}
                      />
                      <span>Actively hiring</span>
                    </div>
                  ) : (
                    <span />
                  )}

                  <span
                    style={{
                      fontSize: '0.74rem',
                      color: '#94a3b8',
                      fontWeight: 600,
                    }}
                  >
                    {job.posted}
                  </span>
                </div>

                {/* Title, Org & Vector Logo */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3
                      style={{
                        fontSize: '1.02rem',
                        fontWeight: 800,
                        color: '#0f172a',
                        lineHeight: 1.32,
                        margin: 0,
                        letterSpacing: '-0.02em',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {job.title}
                    </h3>
                    <div
                      style={{
                        fontSize: '0.82rem',
                        color: '#64748b',
                        fontWeight: 550,
                        marginTop: '4px',
                        lineHeight: 1.3,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {job.org}
                    </div>
                  </div>

                  {/* Company Logo Badge */}
                  <CompanyLogo type={job.logoType} />
                </div>
              </div>

              {/* Middle Row: Location, Compensation, & Skills Tags */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                {/* Location & Compensation */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {/* Location */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '0.84rem', color: '#64748b', fontWeight: 550 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 21C16 16.5 19 13.5 19 9.5C19 5.63401 15.866 2.5 12 2.5C8.13401 2.5 5 5.63401 5 9.5C5 13.5 8 16.5 12 21Z" />
                      <circle cx="12" cy="9.5" r="2.5" />
                    </svg>
                    <span>{job.location}</span>
                  </div>

                  {/* CTC / Salary with Highlight Badge */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem' }}>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        color: '#059669',
                        backgroundColor: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        padding: '2px 7px',
                        borderRadius: '5px',
                        letterSpacing: '0.04em',
                      }}
                    >
                      CTC
                    </span>
                    <span style={{ fontWeight: 800, color: '#0f172a', letterSpacing: '-0.01em' }}>
                      {job.salary}
                    </span>
                  </div>
                </div>

                {/* Skills Chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '2px' }}>
                  {job.skills.slice(0, 3).map((skill) => (
                    <span
                      key={skill}
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#475569',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        padding: '2px 7px',
                        borderRadius: '6px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                  {job.skills.length > 3 && (
                    <span
                      style={{
                        fontSize: '0.70rem',
                        fontWeight: 700,
                        color: '#94a3b8',
                        padding: '2px 4px',
                      }}
                    >
                      +{job.skills.length - 3}
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Row: Tag Badge & Action Arrow */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '12px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                {/* Job Tag Badge */}
                <span
                  style={{
                    backgroundColor: '#f1f5f9',
                    color: '#475569',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: '6px',
                    letterSpacing: '0.02em',
                  }}
                >
                  {job.tag}
                </span>

                {/* View Details Action Link */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    color: '#ff7700',
                    fontSize: '0.86rem',
                    fontWeight: 750,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>View details</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
