export type ResumeTemplateId =
  | 'minimal-exec'
  | 'modern-tech'
  | 'editorial-clean'
  | 'creative-folio'
  | 'academic-cv';

export type ResumeMode = 'template' | 'latex' | 'upload';

export type ApplicationStatus =
  | 'saved'
  | 'applied'
  | 'interviewing'
  | 'offer'
  | 'rejected';

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
  gpa?: string;
  location?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  startDate: string;
  endDate: string;
  current: boolean;
  summary: string;
  highlights: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  techStack: string;
  link?: string;
  date?: string;
  summary: string;
  highlights: string[];
}

export interface JobObjective {
  targetRole: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site' | 'Any';
  employmentType: 'Full-time' | 'Internship' | 'Contract' | 'Part-time';
  expectedSalary: string;
  preferredLocations: string[];
  yearsExperience: number;
  noticePeriod: string;
  openToRelocate: boolean;
}

export interface UserProfile {
  userId: string;
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  age?: string;
  pronouns?: string;
  avatarUrl?: string;
  bio: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  skills: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  objective: JobObjective;
  defaultResumeId?: string;
  updatedAt: string;
}

export interface ResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  summary: string;
  skills: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
}

export interface StoredResume {
  id: string;
  userId: string;
  title: string;
  mode: ResumeMode;
  templateId?: ResumeTemplateId;
  targetJobTitle?: string;
  targetCompany?: string;
  resumeData?: ResumeData;
  latexCode?: string;
  plainText: string;
  fileName?: string;
  fileSize?: number;
  atsScore?: number;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JobApplication {
  id: string;
  userId: string;
  jobId: string;
  jobTitle: string;
  company: string;
  location: string;
  salary?: string;
  workMode?: string;
  sourceUrl?: string;
  applyUrl?: string;
  atsProvider?: string;
  resumeId?: string;
  resumeTitle?: string;
  coverNote?: string;
  status: ApplicationStatus;
  matchScore?: number;
  applyMethod: 'quick-apply' | 'tailored' | 'external-ats';
  appliedAt: string;
  updatedAt: string;
}

export interface AtsMetric {
  id: string;
  label: string;
  score: number;
  tone: 'good' | 'warn';
  detail: string;
}

export interface AtsSectionCheck {
  name: string;
  present: boolean;
  note: string;
}

export interface AtsReport {
  overallScore: number;
  grade: 'Excellent' | 'Strong' | 'Needs Tuning' | 'Low Match';
  metrics: AtsMetric[];
  matchedKeywords: string[];
  missingKeywords: string[];
  sections: AtsSectionCheck[];
  recommendations: string[];
  stats: {
    wordCount: number;
    bulletCount: number;
    quantifiedCount: number;
    actionVerbCount: number;
    hasEmail: boolean;
    hasPhone: boolean;
    hasLink: boolean;
  };
}

export interface ProfileMatchBreakdown {
  overall: number;
  bars: {
    label: string;
    score: number;
    tone: 'good' | 'warn';
    hint: string;
  }[];
  completedSteps: {
    profile: boolean;
    resume: boolean;
    ats: boolean;
    discover: boolean;
    applied: boolean;
  };
}

export function createEmptyProfile(
  userId = 'guest',
  seed?: { name?: string; email?: string; phone?: string }
): UserProfile {
  return {
    userId,
    fullName: seed?.name || '',
    headline: '',
    email: seed?.email || '',
    phone: seed?.phone || '',
    location: '',
    age: '',
    pronouns: '',
    avatarUrl: '',
    bio: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    skills: [],
    education: [],
    experience: [],
    projects: [],
    objective: {
      targetRole: '',
      workMode: 'Remote',
      employmentType: 'Full-time',
      expectedSalary: '',
      preferredLocations: ['Remote'],
      yearsExperience: 0,
      noticePeriod: 'Immediate',
      openToRelocate: true,
    },
    defaultResumeId: undefined,
    updatedAt: new Date().toISOString(),
  };
}

export function createSampleProfile(userId = 'guest'): UserProfile {
  return {
    userId,
    fullName: 'Aarav Mehta',
    headline: 'Full-Stack Software Engineer',
    email: 'aarav.mehta@example.com',
    phone: '+91 98765 43210',
    location: 'Bengaluru, India',
    age: '24',
    pronouns: '',
    avatarUrl: '',
    bio: 'Product-minded full-stack engineer focused on TypeScript, React/Next.js, Node.js APIs, and scalable PostgreSQL systems. Passionate about shipping fast, measurable user experiences.',
    linkedinUrl: 'https://linkedin.com/in/aaravmehta',
    githubUrl: 'https://github.com/aaravmehta',
    portfolioUrl: 'https://aaravmehta.dev',
    skills: [
      'TypeScript',
      'React',
      'Next.js',
      'Node.js',
      'PostgreSQL',
      'Prisma',
      'Tailwind CSS',
      'Docker',
      'AWS',
      'REST APIs',
      'System Design',
      'Git',
    ],
    education: [
      {
        id: 'edu_1',
        institution: 'National Institute of Technology',
        degree: 'B.Tech',
        field: 'Computer Science & Engineering',
        startYear: '2020',
        endYear: '2024',
        gpa: '8.7 / 10',
        location: 'Surathkal, India',
      },
    ],
    experience: [
      {
        id: 'exp_1',
        role: 'Software Engineer',
        company: 'Northstar Labs',
        location: 'Bengaluru, India',
        workMode: 'Remote',
        startDate: 'Jun 2024',
        endDate: 'Present',
        current: true,
        summary: 'Owning core candidate discovery and hiring workflow services across web and API layers.',
        highlights: [
          'Built a Next.js + PostgreSQL job search portal serving 45,000+ monthly active users with sub-180ms p95 queries.',
          'Reduced API latency by 42% by introducing composite indexes and edge caching for search endpoints.',
          'Shipped an automated resume parsing pipeline that improved recruiter screening speed by 3x.',
        ],
      },
      {
        id: 'exp_2',
        role: 'Frontend Engineering Intern',
        company: 'PulseGrid Cloud',
        location: 'Remote',
        workMode: 'Remote',
        startDate: 'Jan 2024',
        endDate: 'May 2024',
        current: false,
        summary: 'Collaborated with design and product to launch reusable analytics dashboards.',
        highlights: [
          'Developed 18+ accessible React components that cut UI delivery time by 28% across three squads.',
          'Improved Lighthouse performance score from 64 to 94 via code splitting and image optimization.',
        ],
      },
    ],
    projects: [
      {
        id: 'proj_1',
        name: 'Skye ATS Studio',
        techStack: 'Next.js, TypeScript, PostgreSQL, Prisma',
        link: 'https://github.com/aaravmehta/skye-ats',
        date: '2026',
        summary: 'Real-time resume tailoring and LaTeX PDF previewer built for software engineers.',
        highlights: [
          'Implemented client-side LaTeX resume parsing with instant preview and ATS keyword gap scoring.',
          'Added batch job matching across 10,000+ scraped listings with direct ATS link resolution.',
        ],
      },
    ],
    objective: {
      targetRole: 'Full-Stack / Frontend Engineer',
      workMode: 'Remote',
      employmentType: 'Full-time',
      expectedSalary: '$90k - $130k / ₹18-26 LPA',
      preferredLocations: ['Remote', 'Bengaluru', 'Hyderabad'],
      yearsExperience: 2,
      noticePeriod: '30 days',
      openToRelocate: true,
    },
    defaultResumeId: undefined,
    updatedAt: new Date().toISOString(),
  };
}
