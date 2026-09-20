'use client';

import React, { useState, useMemo } from 'react';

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
    tag: 'Job',
    categories: ['Big brands', 'Engineering'],
    activelyHiring: true,
    skills: ['Logistics', 'Documentation', 'Back Office', 'Excel'],
    posted: '1 day ago',
    applicants: 342,
  },
  {
    id: 'fj-2',
    title: 'Associate - Data Entry',
    org: 'WNS Global Services Private Limited',
    logoType: 'wns',
    location: 'Nashik',
    salary: '₹ 2,38,000 /year',
    tag: 'Job',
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
    tag: 'Job',
    categories: ['Big brands', 'MBA'],
    activelyHiring: true,
    skills: ['Client Relations', 'Sales Strategy', 'Communication', 'B2B'],
    posted: '2 days ago',
    applicants: 189,
  },
  {
    id: 'fj-4',
    title: 'Sales Associate',
    org: 'Lenskart',
    logoType: 'lenskart',
    location: 'Chennai',
    salary: '₹ 3,00,000 - 3,50,000 /year',
    tag: 'Job',
    categories: ['Big brands', 'MBA'],
    activelyHiring: true,
    skills: ['Retail Sales', 'Customer Experience', 'Product Consulting'],
    posted: '3 days ago',
    applicants: 467,
  },
  {
    id: 'fj-5',
    title: 'Junior UI/UX Designer',
    org: 'Fernpath Studio',
    logoType: 'fernpath',
    location: 'Remote',
    salary: '₹ 3,20,000 - 4,80,000 /year',
    tag: 'Job',
    categories: ['Design', 'Work from home'],
    activelyHiring: true,
    skills: ['Figma', 'Prototyping', 'Design Systems', 'Wireframing'],
    posted: '1 day ago',
    applicants: 612,
  },
  {
    id: 'fj-6',
    title: 'Junior Data Analyst / Scientist',
    org: 'Nimbus Analytics',
    logoType: 'nimbus',
    location: 'Bengaluru',
    salary: '₹ 4,50,000 - 6,00,000 /year',
    tag: 'Job',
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
    tag: 'Job',
    categories: ['Media', 'Work from home'],
    activelyHiring: true,
    skills: ['Content Writing', 'Social Media', 'Canva', 'Storytelling'],
    posted: '4 days ago',
    applicants: 275,
  },
  {
    id: 'fj-8',
    title: 'Graduate Trainee Engineer',
    org: 'Sable Systems',
    logoType: 'sable',
    location: 'Hyderabad',
    salary: '₹ 4,00,000 /year',
    tag: 'Job',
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

// Vector Logo Renderer for authentic company marks
function CompanyLogo({ type }: { type: FresherJob['logoType'] }) {
  switch (type) {
    case 'wns':
      return (
        <div
          style={{
            width: '48px',
            height: '42px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            flexShrink: 0,
          }}
        >
          <span style={{ fontWeight: 900, fontSize: '0.82rem', letterSpacing: '-0.02em', color: '#000000', lineHeight: 1 }}>
            WNS
          </span>
          <span style={{ fontSize: '0.38rem', color: '#64748b', fontWeight: 600, letterSpacing: '-0.01em', marginTop: '2px' }}>
            Part of Opp.
          </span>
        </div>
      );
    case 'lenskart':
      return (
        <div
          style={{
            width: '48px',
            height: '42px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            flexShrink: 0,
          }}
        >
          {/* Lenskart Infinity Eyeglasses Mark */}
          <svg width="24" height="12" viewBox="0 0 32 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#000000" strokeWidth="2.5" />
            <circle cx="24" cy="8" r="6" stroke="#000000" strokeWidth="2.5" />
            <path d="M14 8h4" stroke="#000000" strokeWidth="2.5" />
          </svg>
          <span style={{ fontSize: '0.45rem', fontWeight: 900, color: '#000000', marginTop: '2px', letterSpacing: '-0.02em' }}>
            lenskart
          </span>
        </div>
      );
    case 'naturals':
      return (
        <div
          style={{
            width: '48px',
            height: '42px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            flexShrink: 0,
          }}
        >
          <span style={{ color: '#ff7700', fontSize: '0.75rem', fontWeight: 900, fontStyle: 'italic', letterSpacing: '-0.03em' }}>
            naturals
          </span>
          <span style={{ fontSize: '0.38rem', color: '#10b981', fontWeight: 800, textTransform: 'uppercase' }}>
            SALON
          </span>
        </div>
      );
    case 'nimbus':
      return (
        <div
          style={{
            width: '48px',
            height: '42px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            backgroundColor: '#008BDC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            color: '#ffffff',
            fontWeight: 900,
            fontSize: '0.85rem',
            flexShrink: 0,
          }}
        >
          NL
        </div>
      );
    case 'fernpath':
      return (
        <div
          style={{
            width: '48px',
            height: '42px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            backgroundColor: '#8056d4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            color: '#ffffff',
            fontWeight: 900,
            fontSize: '0.85rem',
            flexShrink: 0,
          }}
        >
          FP
        </div>
      );
    default:
      return (
        <div
          style={{
            width: '48px',
            height: '42px',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            backgroundColor: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            color: '#475569',
            fontSize: '0.78rem',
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
  const scrollRef = React.useRef<HTMLDivElement>(null);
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
      const scrollAmount = 320;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      setTimeout(checkScroll, 300);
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
        padding: '36px 28px 48px 28px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
      }}
    >
      {/* ── Section Title & Comic Accents ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <h2
            style={{
              fontSize: '2.15rem',
              fontWeight: 900,
              color: '#0f172a',
              letterSpacing: '-0.03em',
              margin: 0,
              lineHeight: 1.1,
            }}
          >
            Fresher Jobs
          </h2>
          {/* Vibrant Comic Badge */}
          <span
            style={{
              backgroundColor: '#ff7700',
              color: '#ffffff',
              fontSize: '0.72rem',
              fontWeight: 900,
              padding: '3px 9px',
              borderRadius: '6px',
              border: '1.5px solid #000000',
              boxShadow: '2px 2px 0px #000000',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            POPULAR
          </span>
        </div>

        {/* Right Header: Swipe Arrows */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Swipe Arrow Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => handleScroll('left')}
              disabled={!canScrollLeft}
              aria-label="Swipe left"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#ffffff',
                border: '1.5px solid #008BDC',
                color: '#008BDC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: canScrollLeft ? 'pointer' : 'not-allowed',
                opacity: canScrollLeft ? 1 : 0.35,
                boxShadow: '0 2px 8px rgba(0, 139, 220, 0.15)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (canScrollLeft) e.currentTarget.style.backgroundColor = '#f0f9ff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#ffffff';
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M15 19L8 12L15 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <button
              onClick={() => handleScroll('right')}
              disabled={!canScrollRight}
              aria-label="Swipe right"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#008BDC',
                border: '1.5px solid #008BDC',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: canScrollRight ? 'pointer' : 'not-allowed',
                opacity: canScrollRight ? 1 : 0.35,
                boxShadow: '0 2px 8px rgba(0, 139, 220, 0.25)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (canScrollRight) e.currentTarget.style.backgroundColor = '#0077bd';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#008BDC';
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ── Category Filter Pills ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          overflowX: 'auto',
          paddingBottom: '4px',
          scrollbarWidth: 'none',
        }}
      >
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                if (scrollRef.current) {
                  scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                }
              }}
              style={{
                borderRadius: '9999px',
                padding: '9px 20px',
                fontSize: '0.9rem',
                fontWeight: isActive ? 700 : 500,
                border: isActive ? '1.5px solid #008BDC' : '1.5px solid rgba(255, 255, 255, 0.7)',
                backgroundColor: isActive ? '#008BDC' : '#ffffff',
                color: isActive ? '#ffffff' : '#334155',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                boxShadow: isActive
                  ? '0 4px 12px rgba(0, 139, 220, 0.3)'
                  : '0 2px 6px rgba(0, 0, 0, 0.04)',
                transition: 'all 0.18s ease',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#f8fafc';
                  e.currentTarget.style.borderColor = '#008BDC';
                  e.currentTarget.style.color = '#008BDC';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#ffffff';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.7)';
                  e.currentTarget.style.color = '#334155';
                }
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* ── Swipeable Cards Track (Touch swipe & Drag supported) ── */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUpOrLeave}
        onMouseLeave={onMouseUpOrLeave}
        style={{
          display: 'flex',
          gap: '20px',
          overflowX: 'auto',
          scrollSnapType: isDragging ? 'none' : 'x mandatory',
          scrollBehavior: isDragging ? 'auto' : 'smooth',
          paddingTop: '6px',
          paddingBottom: '16px',
          paddingLeft: '4px',
          paddingRight: '4px',
          scrollbarWidth: 'none',
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {filteredJobs.map((job) => (
          <div
            key={job.id}
            style={{
              width: '300px',
              minWidth: '300px',
              maxWidth: '300px',
              flexShrink: 0,
              scrollSnapAlign: 'start',
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.8)',
              position: 'relative',
              transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
              cursor: 'pointer',
            }}
            onClick={() => {
              if (!hasMoved && onSelectJob) {
                onSelectJob(job);
              }
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 18px 35px rgba(0, 0, 0, 0.12)';
              e.currentTarget.style.borderColor = '#008BDC';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.8)';
            }}
          >
            {/* Top Row: Actively Hiring Pill Badge */}
            <div>
              {job.activelyHiring && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '3px 8px',
                    backgroundColor: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    borderRadius: '5px',
                    color: '#008BDC',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    marginBottom: '12px',
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M7 17L17 7M17 7H7M17 7V17"
                      stroke="#008BDC"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Actively hiring</span>
                </div>
              )}

              {/* Title, Org & Logo Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <h3
                    style={{
                      fontSize: '1rem',
                      fontWeight: 800,
                      color: '#0f172a',
                      lineHeight: 1.28,
                      margin: 0,
                    }}
                  >
                    {job.title}
                  </h3>
                  <div
                    style={{
                      fontSize: '0.82rem',
                      color: '#64748b',
                      fontWeight: 500,
                      marginTop: '4px',
                      lineHeight: 1.3,
                    }}
                  >
                    {job.org}
                  </div>
                </div>

                {/* Company Vector Logo */}
                <CompanyLogo type={job.logoType} />
              </div>
            </div>

            {/* Middle Row: Location & Salary */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                paddingTop: '10px',
                borderTop: '1px solid #f1f5f9',
              }}
            >
              {/* Location */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '0.84rem', color: '#475569' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 21C16 16.5 19 13.5 19 9.5C19 5.63401 15.866 2.5 12 2.5C8.13401 2.5 5 5.63401 5 9.5C5 13.5 8 16.5 12 21Z"
                    stroke="#64748b"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="9.5" r="2.5" stroke="#64748b" strokeWidth="2" />
                </svg>
                <span>{job.location}</span>
              </div>

              {/* Salary */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '0.84rem', color: '#334155', fontWeight: 600 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="5" width="20" height="14" rx="2" stroke="#64748b" strokeWidth="2" />
                  <circle cx="12" cy="12" r="3" stroke="#64748b" strokeWidth="2" />
                  <path d="M6 9h.01M18 15h.01" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span>{job.salary}</span>
              </div>
            </div>

            {/* Bottom Row: Tag & View Details Action */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '12px',
                borderTop: '1px solid #f1f5f9',
              }}
            >
              {/* Job Badge */}
              <span
                style={{
                  backgroundColor: '#f1f5f9',
                  color: '#475569',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: '6px',
                }}
              >
                {job.tag}
              </span>

              {/* View details > */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#008BDC',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  transition: 'gap 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.gap = '7px')}
                onMouseLeave={(e) => (e.currentTarget.style.gap = '4px')}
              >
                <span>View details</span>
                <svg width="6" height="10" viewBox="0 0 6 10" fill="none">
                  <path d="M1 1L5 5L1 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
