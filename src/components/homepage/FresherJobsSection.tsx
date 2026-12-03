'use client';

import React, { useState, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';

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
    skills: ['Data Entry', 'MS Office', 'Typing', 'Accuracy'],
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
    skills: ['Client Relations', 'Sales Strategy', 'B2B'],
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
    skills: ['Retail Sales', 'Customer Experience', 'Consulting'],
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
    skills: ['Figma', 'Prototyping', 'Design Systems'],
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
    skills: ['Python', 'SQL', 'Tableau', 'Statistics'],
    posted: '4h ago',
    applicants: 280,
  },
  {
    id: 'fj-7',
    title: 'Frontend Engineering Intern',
    org: 'Wave Robotics',
    logoType: 'wave',
    location: 'Remote',
    salary: '₹ 3,60,000 /year',
    tag: 'Work from home',
    categories: ['Engineering', 'Work from home'],
    activelyHiring: true,
    skills: ['React', 'TypeScript', 'Next.js', 'CSS'],
    posted: '1d ago',
    applicants: 390,
  },
  {
    id: 'fj-8',
    title: 'Marketing & Growth Associate',
    org: 'Sable Commerce',
    logoType: 'sable',
    location: 'Delhi NCR',
    salary: '₹ 2,80,000 - 3,80,000 /year',
    tag: 'Part-time',
    categories: ['MBA', 'Part-time'],
    activelyHiring: true,
    skills: ['SEO', 'Content', 'Growth', 'Analytics'],
    posted: '2d ago',
    applicants: 150,
  },
];

const CATEGORIES = [
  'Big brands',
  'Work from home',
  'Part-time',
  'MBA',
  'Engineering',
  'Data Science',
  'Design',
];

interface FresherJobsSectionProps {
  onSelectJob?: (job: FresherJob) => void;
}

export default function FresherJobsSection({ onSelectJob }: FresherJobsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Big brands');

  const filteredJobs = useMemo(() => {
    if (selectedCategory === 'All') return ALL_FRESHER_JOBS;
    return ALL_FRESHER_JOBS.filter((job) => job.categories.includes(selectedCategory));
  }, [selectedCategory]);

  return (
    <section
      style={{
        maxWidth: '1320px',
        margin: '0 auto',
        padding: '56px 24px 72px',
        borderTop: '1px solid #E5E7E1',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div>
          <span
            className="sig-mono"
            style={{
              fontSize: '0.75rem',
              color: '#555E57',
              fontWeight: 600,
              textTransform: 'uppercase',
            }}
          >
            Early Career Index
          </span>
          <h2
            className="sig-display"
            style={{
              fontSize: 'clamp(1.6rem, 2.5vw, 1.95rem)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#171B18',
              marginTop: '4px',
            }}
          >
            Entry-level &amp; fresher roles
          </h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {['All', ...CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: active ? '#171B18' : '#E5E7E1',
                  backgroundColor: active ? '#C5FF65' : '#FFFFFF',
                  color: '#171B18',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
          gap: '14px',
        }}
      >
        {filteredJobs.map((job) => (
          <div
            key={job.id}
            onClick={() => onSelectJob?.(job)}
            className="sig-card-light"
            style={{
              padding: '20px 22px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '14px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.86rem', fontWeight: 600, color: '#555E57' }}>{job.org}</span>
                <span className="sig-mono" style={{ fontSize: '0.78rem', color: '#737B75' }}>
                  {job.location} · {job.posted}
                </span>
              </div>

              <h3
                className="sig-display"
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 600,
                  color: '#171B18',
                  lineHeight: 1.35,
                  marginBottom: '8px',
                }}
              >
                {job.title}
              </h3>

              <div style={{ fontSize: '0.82rem', color: '#555E57' }}>
                {job.skills.slice(0, 3).join('  ·  ')}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '12px',
                borderTop: '1px solid #EAECE7',
              }}
            >
              <span className="sig-mono" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#171B18' }}>
                {job.salary}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#171B18',
                }}
              >
                Inspect <ArrowRight size={14} />
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
