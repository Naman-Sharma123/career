import { JobListing, WorkMode, JobCategory, ExperienceLevel } from '@/data/listingsData';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  'https://skye-careers.onrender.com'
).replace(/\/$/, '');

export interface ApiJobsResponse {
  success: boolean;
  data: any[];
  totalJobs?: number;
  pagination?: {
    page: number;
    limit: number;
    totalJobs: number;
    totalPages: number;
  };
  message?: string;
  error?: string;
}

export interface ApiJobDetailResponse {
  success: boolean;
  data?: any;
  message?: string;
  error?: string;
}

const GRADIENTS = [
  'linear-gradient(135deg, #4285F4 0%, #34A853 100%)',
  'linear-gradient(135deg, #635BFF 0%, #4338ca 100%)',
  'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
  'linear-gradient(135deg, #10b981 0%, #047857 100%)',
  'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
  'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
  'linear-gradient(135deg, #ff7700 0%, #ea580c 100%)',
];

function getCompanyGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

function getInitials(name: string): string {
  if (!name) return 'TC';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Intelligent categorization based on title, skills and description
 */
function inferCategory(title: string = '', skills: string[] = [], desc: string = ''): JobCategory {
  const text = `${title} ${skills.join(' ')} ${desc.slice(0, 300)}`.toLowerCase();

  if (/data|ai|machine learning|deep learning|analytics|data science|nlp|vision|ml\b|bi\b|python/.test(text)) {
    return 'AI & Data Science';
  }
  if (/design|product manager|ui\/ux|ux\b|ui\b|figma|graphic|creative|visual|prototyp/.test(text)) {
    return 'Product & Design';
  }
  if (/marketing|growth|sales|seo|content|copywriter|social media|account executive|business dev|b2b/.test(text)) {
    return 'Growth & Marketing';
  }
  if (/finance|accountant|accounting|underwrit|credit|billing|payroll|audit|compliance|legal|operations|hr\b|human resources/.test(text)) {
    return 'Operations & Finance';
  }
  return 'Engineering & Tech';
}

function inferWorkMode(rawMode?: string, location: string = '', desc: string = ''): WorkMode {
  if (rawMode === 'Remote' || rawMode === 'Hybrid' || rawMode === 'On-site') {
    return rawMode;
  }
  const text = `${rawMode || ''} ${location} ${desc.slice(0, 200)}`.toLowerCase();
  if (text.includes('remote') || text.includes('anywhere') || text.includes('work from home')) return 'Remote';
  if (text.includes('hybrid')) return 'Hybrid';
  return 'On-site';
}

function inferExperience(rawExp?: string, title: string = ''): ExperienceLevel {
  if (
    rawExp === 'Entry Level (0-1 yr)' ||
    rawExp === 'Mid Level (2-4 yrs)' ||
    rawExp === 'Senior (5+ yrs)' ||
    rawExp === 'Lead / Staff'
  ) {
    return rawExp;
  }
  const t = title.toLowerCase();
  if (/director|vp\b|vice president|head of|staff|principal|chief/.test(t)) {
    return 'Lead / Staff';
  }
  if (/senior|sr\.|sr\b|lead|architect/.test(t)) {
    return 'Senior (5+ yrs)';
  }
  if (/junior|jr\.|jr\b|entry|associate|intern|trainee|fresher|graduate/.test(t)) {
    return 'Entry Level (0-1 yr)';
  }
  return 'Mid Level (2-4 yrs)';
}

function parseSalaryMin(salaryText: string = '', rawMin?: number): number {
  if (typeof rawMin === 'number' && rawMin > 0) return rawMin;
  const match = salaryText.match(/(\d+[\d,]*)/);
  if (match) {
    const num = parseInt(match[1].replace(/,/g, ''), 10);
    if (!isNaN(num)) return num;
  }
  return 0;
}

export function mapApiJobToJobListing(raw: any): JobListing {
  const company = raw.company || raw.companyName || 'Tech Enterprise';
  const title = raw.title || 'Technical Specialist';
  const rawSkills = Array.isArray(raw.skills)
    ? raw.skills.map((s: string) => s.replace(/-/g, ' '))
    : raw.skills
    ? [String(raw.skills).replace(/-/g, ' ')]
    : ['Technology', 'Cloud'];

  const category: JobCategory = raw.category || inferCategory(title, rawSkills, raw.description || '');
  const workMode: WorkMode = inferWorkMode(raw.workMode, raw.location || '', raw.description || '');
  const experience: ExperienceLevel = inferExperience(raw.experience, title);

  const salaryString =
    raw.salary ||
    (raw.salaryMin && raw.salaryMax
      ? `₹${raw.salaryMin.toLocaleString('en-IN')} - ₹${raw.salaryMax.toLocaleString('en-IN')} / yr`
      : raw.salaryMin
      ? `₹${raw.salaryMin.toLocaleString('en-IN')} / yr`
      : 'Competitive CTC');

  const salaryMin = parseSalaryMin(salaryString, raw.salaryMin);

  return {
    id: String(raw.id || raw._id || Math.random().toString(36).substring(2)),
    title,
    company,
    companyInitials: raw.companyInitials || getInitials(company),
    logoColor: raw.logoColor || getCompanyGradient(company),
    category,
    location: raw.location || (workMode === 'Remote' ? 'Remote, Global' : 'India'),
    workMode,
    experience,
    salary: salaryString,
    salaryMin,
    skills: rawSkills.slice(0, 6),
    postedDate: raw.createdAt
      ? new Date(raw.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : raw.postedDate
      ? new Date(raw.postedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : 'Recently',
    applicants: typeof raw.applicants === 'number' ? raw.applicants : Math.floor(Math.random() * 40) + 12,
    featured: Boolean(raw.featured),
    urgentlyHiring: Boolean(raw.urgentlyHiring),
    description: raw.description || 'Dynamic position queried directly from production database.',
    responsibilities: Array.isArray(raw.responsibilities) && raw.responsibilities.length > 0
      ? raw.responsibilities
      : ['Contribute to architectural decision making and scalable feature delivery.', 'Collaborate with cross-functional peers to implement solutions.'],
    requirements: Array.isArray(raw.requirements) && raw.requirements.length > 0
      ? raw.requirements
      : ['Solid fundamentals in software systems and best practices.', 'Strong communication and analytical skills.'],
    perks: Array.isArray(raw.perks) && raw.perks.length > 0
      ? raw.perks
      : ['Competitive Compensation', 'Flexible Work Options', 'Health Benefits'],
    sourceUrl: raw.sourceUrl || raw.sourceJobId || raw.applyUrl || raw.applicationUrl || undefined,
    resolvedUrl: raw.resolvedUrl || undefined,
    atsProvider: raw.atsProvider || undefined,
  };
}

export async function resolveJobApplyUrl(id: string): Promise<{
  resolvedUrl: string | null;
  atsProvider: string;
  internalApplyUrl: string;
} | null> {
  try {
    const res = await fetch(`/api/jobs/${encodeURIComponent(id)}/resolve`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.success && json?.data) {
      return {
        resolvedUrl: json.data.resolvedUrl || json.data.sourceUrl || null,
        atsProvider: json.data.atsProvider || 'Direct',
        internalApplyUrl: `/api/jobs/${encodeURIComponent(id)}/apply`,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export interface FetchLiveJobsResult {
  jobs: JobListing[];
  totalJobs: number;
  totalPages: number;
  currentPage: number;
  error?: string;
}

export async function fetchLiveJobs(params?: {
  search?: string;
  category?: string;
  workMode?: string;
  page?: number;
  limit?: number;
  sort?: string;
}): Promise<FetchLiveJobsResult> {
  const emptyResult: FetchLiveJobsResult = {
    jobs: [],
    totalJobs: 0,
    totalPages: 0,
    currentPage: params?.page || 1,
  };

  try {
    const isBrowser = typeof window !== 'undefined';
    const baseUrl = isBrowser ? window.location.origin : API_BASE_URL;
    const url = new URL(`${baseUrl}/api/jobs`);
    if (params?.search) url.searchParams.set('search', params.search);
    if (params?.category && params.category !== 'All') url.searchParams.set('category', params.category);
    if (params?.workMode && params.workMode !== 'All') url.searchParams.set('workMode', params.workMode);
    url.searchParams.set('page', String(params?.page || 1));
    url.searchParams.set('limit', String(params?.limit || 50));
    if (params?.sort) url.searchParams.set('sort', params.sort);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s to allow live DB query

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`[Live Database] API status: ${res.status}`);
      return { ...emptyResult, error: `Database status ${res.status}` };
    }

    const json: ApiJobsResponse = await res.json();
    if (json.success && Array.isArray(json.data)) {
      const mappedJobs = json.data.map(mapApiJobToJobListing);
      const totalJobs = json.pagination?.totalJobs || json.totalJobs || mappedJobs.length;
      const totalPages = json.pagination?.totalPages || Math.ceil(totalJobs / (params?.limit || 50)) || 1;
      return {
        jobs: mappedJobs,
        totalJobs,
        totalPages,
        currentPage: json.pagination?.page || params?.page || 1,
      };
    }
    return emptyResult;
  } catch (err: any) {
    console.error('[Live Database API Error]:', err?.message || err);
    return { ...emptyResult, error: err?.message || 'Database connection error' };
  }
}

export async function fetchLiveJobById(id: string): Promise<JobListing | null> {
  try {
    const isBrowser = typeof window !== 'undefined';
    const baseUrl = isBrowser ? window.location.origin : API_BASE_URL;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const res = await fetch(`${baseUrl}/api/jobs/${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (!res.ok) return null;

    const json: ApiJobDetailResponse = await res.json();
    if (json.success && json.data) {
      return mapApiJobToJobListing(json.data);
    }
    return null;
  } catch (err: any) {
    console.error(`[Live Database] Error fetching job ${id}:`, err?.message || err);
    return null;
  }
}
