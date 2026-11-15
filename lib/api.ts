import { JobListing, WorkMode, JobCategory, ExperienceLevel } from '@/data/listingsData';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  'https://skye-careers.onrender.com'
).replace(/\/$/, '');

export interface ApiJobsResponse {
  success: boolean;
  data: any[];
  pagination?: {
    page: number;
    limit: number;
    totalJobs: number;
    totalPages: number;
  };
  message?: string;
}

export interface ApiJobDetailResponse {
  success: boolean;
  data?: any;
  message?: string;
}

const GRADIENTS = [
  'linear-gradient(135deg, #4285F4 0%, #34A853 100%)',
  'linear-gradient(135deg, #635BFF 0%, #4338ca 100%)',
  'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
  'linear-gradient(135deg, #10b981 0%, #047857 100%)',
  'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
  'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
];

function getCompanyGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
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

export function mapApiJobToJobListing(raw: any): JobListing {
  const company = raw.company || raw.companyName || 'Tech Partner';
  const rawCategory = raw.category || 'Engineering & Tech';
  const validCategories: JobCategory[] = [
    'Engineering & Tech',
    'Product & Design',
    'Growth & Marketing',
    'Operations & Finance',
    'AI & Data Science',
  ];
  const category = validCategories.includes(rawCategory) ? rawCategory : 'Engineering & Tech';

  const rawWorkMode = raw.workMode || raw.type || 'Remote';
  const validWorkModes: WorkMode[] = ['Remote', 'Hybrid', 'On-site'];
  const workMode: WorkMode = validWorkModes.includes(rawWorkMode) ? rawWorkMode : 'Remote';

  const rawExp = raw.experience || 'Entry Level (0-1 yr)';
  const validExp: ExperienceLevel[] = [
    'Entry Level (0-1 yr)',
    'Mid Level (2-4 yrs)',
    'Senior (5+ yrs)',
    'Lead / Staff',
  ];
  const experience: ExperienceLevel = validExp.includes(rawExp) ? rawExp : 'Entry Level (0-1 yr)';

  const salaryString =
    raw.salary ||
    (raw.salaryMin && raw.salaryMax
      ? `₹${raw.salaryMin.toLocaleString('en-IN')} - ₹${raw.salaryMax.toLocaleString('en-IN')} / yr`
      : raw.salaryMin
      ? `₹${raw.salaryMin.toLocaleString('en-IN')} / yr`
      : 'Competitive CTC');

  const salaryMin = typeof raw.salaryMin === 'number' ? raw.salaryMin : 0;

  return {
    id: String(raw._id || raw.id || Math.random().toString(36).substring(2)),
    title: raw.title || 'Software Engineer',
    company,
    companyInitials: raw.companyInitials || getInitials(company),
    logoColor: raw.logoColor || getCompanyGradient(company),
    category,
    location: raw.location || (workMode === 'Remote' ? 'Remote, Global' : 'Bengaluru, India'),
    workMode,
    experience,
    salary: salaryString,
    salaryMin,
    skills: Array.isArray(raw.skills) ? raw.skills : raw.skills ? [String(raw.skills)] : ['TypeScript', 'Cloud'],
    postedDate: raw.createdAt ? new Date(raw.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : (raw.postedDate || 'Recently posted'),
    applicants: typeof raw.applicants === 'number' ? raw.applicants : 14,
    featured: Boolean(raw.featured),
    urgentlyHiring: Boolean(raw.urgentlyHiring),
    description: raw.description || 'Join our high-impact team to build scalable digital infrastructure.',
    responsibilities: Array.isArray(raw.responsibilities) && raw.responsibilities.length > 0
      ? raw.responsibilities
      : ['Contribute to architectural decision making and scalable feature delivery.', 'Collaborate with cross-functional engineering and design peers.'],
    requirements: Array.isArray(raw.requirements) && raw.requirements.length > 0
      ? raw.requirements
      : ['Solid fundamentals in computer science and clean code practices.', 'Strong teamwork and analytical problem-solving abilities.'],
    perks: Array.isArray(raw.perks) && raw.perks.length > 0
      ? raw.perks
      : ['Comprehensive Medical Coverage', 'Flexible Remote Options', 'Annual Learning & Conference Stipend'],
    sourceUrl: raw.sourceUrl || raw.applyUrl || raw.applicationUrl || raw.apply_url || undefined,
  };
}

export interface FetchLiveJobsResult {
  jobs: JobListing[];
  totalJobs: number;
  totalPages: number;
  currentPage: number;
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
    url.searchParams.set('limit', String(params?.limit || 100));
    if (params?.sort) url.searchParams.set('sort', params.sort);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 14000);

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`[Live API] Status ${res.status}:`, res.statusText);
      return emptyResult;
    }

    const json: ApiJobsResponse = await res.json();
    if (json.success && Array.isArray(json.data)) {
      const mappedJobs = json.data.map(mapApiJobToJobListing);
      return {
        jobs: mappedJobs,
        totalJobs: json.pagination?.totalJobs || mappedJobs.length,
        totalPages: json.pagination?.totalPages || 1,
        currentPage: json.pagination?.page || params?.page || 1,
      };
    }
    return emptyResult;
  } catch (err: any) {
    console.warn('[Live API] Could not retrieve live jobs:', err?.message || err);
    return emptyResult;
  }
}

export async function fetchLiveJobById(id: string): Promise<JobListing | null> {
  try {
    const isBrowser = typeof window !== 'undefined';
    const baseUrl = isBrowser ? window.location.origin : API_BASE_URL;
    const res = await fetch(`${baseUrl}/api/jobs/${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-store',
    });

    if (!res.ok) return null;

    const json: ApiJobDetailResponse = await res.json();
    if (json.success && json.data) {
      return mapApiJobToJobListing(json.data);
    }
    return null;
  } catch (err: any) {
    console.warn(`[Live API] Could not fetch job ${id}:`, err?.message || err);
    return null;
  }
}
