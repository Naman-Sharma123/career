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

function inferCategory(title: string = '', skills: string[] = [], desc: string = ''): JobCategory {
  const titleText = `${title} ${skills.join(' ')}`.toLowerCase();

  if (/\b(ai|ml|machine learning|deep learning|data scien\w*|data engineer\w*|data analyst\w*|nlp|llm|computer vision|analytics)\b/.test(titleText)) {
    return 'AI & Data Science';
  }
  if (/\b(design\w*|product manager|product lead|ui\/ux|ux|figma|graphic|creative|visual|prototyp\w*)\b/.test(titleText)) {
    return 'Product & Design';
  }
  if (/\b(marketing|growth|sales|seo|content|copywriter|social media|account executive|business dev\w*|bdr|sdr|b2b)\b/.test(titleText)) {
    return 'Growth & Marketing';
  }
  if (/\b(finance|accountant|accounting|underwrit\w*|credit|billing|payroll|audit|compliance|legal|operations|hr|human resources|recruit\w*|talent)\b/.test(titleText)) {
    return 'Operations & Finance';
  }
  if (/\b(engineer\w*|developer|software|backend|frontend|full.?stack|devops|sre|architect|cloud|qa|sdet|mobile|ios|android)\b/.test(titleText)) {
    return 'Engineering & Tech';
  }
  const descSample = desc.slice(0, 200).toLowerCase();
  if (/\b(machine learning|deep learning|data science|llm|nlp)\b/.test(descSample)) return 'AI & Data Science';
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

function formatCompactLocation(rawLoc: string = '', workMode: WorkMode = 'On-site'): string {
  const cleaned = String(rawLoc || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return workMode === 'Remote' ? 'Remote, Global' : 'Global';

  const parts = cleaned
    .split(/\s*[;]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Collapse massive multi-country lists (e.g. Mercor listing 100+ countries)
  if (parts.length >= 4) {
    return workMode === 'Remote' || cleaned.length > 80 ? 'Remote · Global' : `${parts[0]} +${parts.length - 1}`;
  }
  if (parts.length >= 2) {
    const joined = `${parts[0]}; ${parts[1]}`;
    return parts.length === 2 && joined.length <= 40 ? joined : `${parts[0]} +${parts.length - 1}`;
  }
  // Single string that still lists many comma-separated regions
  const commas = cleaned.split(/\s*,\s*/).filter(Boolean);
  if (commas.length >= 4 || cleaned.length > 44) {
    return commas.length >= 2 ? `${commas[0]}, ${commas[1]}` : `${cleaned.slice(0, 38).trim()}…`;
  }
  return cleaned;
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

  const rawPosted = raw.postedDate || raw.createdAt;
  const postedDateObj = rawPosted ? new Date(rawPosted) : null;
  const hasValidPostedDate = Boolean(postedDateObj && !Number.isNaN(postedDateObj.getTime()));

  return {
    id: String(raw.id || raw._id || Math.random().toString(36).substring(2)),
    title,
    company,
    companyInitials: raw.companyInitials || getInitials(company),
    logoColor: raw.logoColor || getCompanyGradient(company),
    category,
    location: formatCompactLocation(raw.location || '', workMode),
    workMode,
    experience,
    salary: salaryString,
    salaryMin,
    skills: rawSkills.slice(0, 6),
    postedDate: hasValidPostedDate
      ? postedDateObj!.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : 'Recently',
    postedAtIso: hasValidPostedDate ? postedDateObj!.toISOString() : undefined,
    applicants: typeof raw.applicants === 'number' ? raw.applicants : 24,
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
  aborted?: boolean;
}

export interface FetchJobsParams {
  search?: string;
  category?: string;
  workMode?: string;
  workModes?: string[];
  locations?: string[];
  companies?: string[];
  postedBy?: string[];
  departments?: string[];
  industries?: string[];
  roleCategories?: string[];
  salaries?: string[];
  freshness?: number | null;
  maxExp?: number | null;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface DbFacetItem {
  value: string;
  label: string;
  count: number;
}

export interface DbFacetsResponse {
  totalJobs: number;
  workModes: DbFacetItem[];
  departments: DbFacetItem[];
  locations: DbFacetItem[];
  topCompanies: DbFacetItem[];
  postedBy: DbFacetItem[];
  industries: DbFacetItem[];
  roleCategories: DbFacetItem[];
  salaries: DbFacetItem[];
  freshness: DbFacetItem[];
  experience: DbFacetItem[];
}

// ============================================================================
// CLIENT-SIDE IN-MEMORY + SESSION CACHE + IN-FLIGHT DEDUPLICATION
// Makes /jobs and /jobs/[id] open instantaneously after the preloader warms up!
// ============================================================================
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const SS_LIST_KEY = 'skye_jobs_default_pool_v1';
const SS_TIME_KEY = 'skye_jobs_default_pool_ts_v1';

interface CachedListEntry {
  result: FetchLiveJobsResult;
  ts: number;
}

const listCache = new Map<string, CachedListEntry>();
const jobByIdCache = new Map<string, { job: JobListing; ts: number }>();
const inflightList = new Map<string, Promise<FetchLiveJobsResult>>();
const inflightJob = new Map<string, Promise<JobListing | null>>();

function getParamsKey(params?: FetchJobsParams): string {
  return JSON.stringify({
    search: (params?.search || '').trim().toLowerCase(),
    category: params?.category && params.category !== 'All' ? params.category : '',
    workMode: params?.workMode && params.workMode !== 'All' ? params.workMode : '',
    workModes: (params?.workModes || []).slice().sort(),
    locations: (params?.locations || []).slice().sort(),
    companies: (params?.companies || []).slice().sort(),
    postedBy: (params?.postedBy || []).slice().sort(),
    departments: (params?.departments || []).slice().sort(),
    industries: (params?.industries || []).slice().sort(),
    roleCategories: (params?.roleCategories || []).slice().sort(),
    salaries: (params?.salaries || []).slice().sort(),
    freshness: params?.freshness || 0,
    maxExp: params?.maxExp && params.maxExp < 15 ? params.maxExp : 15,
    page: params?.page || 1,
    limit: params?.limit || 50,
    sort: params?.sort || 'newest',
  });
}

function isDefaultFirstPage(params?: FetchJobsParams): boolean {
  return (
    !(params?.search || '').trim() &&
    (!params?.category || params.category === 'All') &&
    (!params?.workMode || params.workMode === 'All') &&
    !(params?.workModes?.length) &&
    !(params?.locations?.length) &&
    !(params?.companies?.length) &&
    !(params?.postedBy?.length) &&
    !(params?.departments?.length) &&
    !(params?.industries?.length) &&
    !(params?.roleCategories?.length) &&
    !(params?.salaries?.length) &&
    !(params?.freshness) &&
    !(params?.maxExp && params.maxExp < 15) &&
    (params?.page || 1) === 1
  );
}

function indexJobsById(jobs: JobListing[]) {
  const now = Date.now();
  for (const job of jobs) {
    if (job?.id) {
      jobByIdCache.set(job.id, { job, ts: now });
    }
  }
}

function persistDefaultPool(result: FetchLiveJobsResult) {
  if (typeof window === 'undefined' || result.jobs.length === 0) return;
  try {
    // Store slim descriptions so sessionStorage stays comfortably under 5MB
    const slimJobs = result.jobs.map((j) => ({
      ...j,
      description: (j.description || '').slice(0, 2000),
    }));
    window.sessionStorage.setItem(
      SS_LIST_KEY,
      JSON.stringify({ ...result, jobs: slimJobs })
    );
    window.sessionStorage.setItem(SS_TIME_KEY, String(Date.now()));
  } catch {
    // Ignore quota errors gracefully
  }
}

function readDefaultPoolFromSession(): CachedListEntry | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SS_LIST_KEY);
    const ts = Number(window.sessionStorage.getItem(SS_TIME_KEY) || 0);
    if (!raw || !ts || Date.now() - ts > CACHE_TTL_MS) return null;
    const parsed = JSON.parse(raw) as FetchLiveJobsResult;
    if (!parsed?.jobs?.length) return null;
    indexJobsById(parsed.jobs);
    return { result: parsed, ts };
  } catch {
    return null;
  }
}

/**
 * Synchronous instant cache read so /jobs and homepage render on frame 0 with zero wait!
 */
export function getCachedJobs(params?: FetchJobsParams): FetchLiveJobsResult | null {
  if (typeof window === 'undefined') return null;
  const key = getParamsKey(params);
  const mem = listCache.get(key);
  if (mem && Date.now() - mem.ts < CACHE_TTL_MS) {
    return mem.result;
  }

  // If requesting a default page 1 slice (e.g., 12, 50, 80) and we have the prefetched 80-job pool
  if (isDefaultFirstPage(params)) {
    const poolKey = getParamsKey({ limit: 80, page: 1, sort: params?.sort || 'newest' });
    const poolEntry = listCache.get(poolKey) || readDefaultPoolFromSession();
    if (poolEntry && Date.now() - poolEntry.ts < CACHE_TTL_MS) {
      const requested = params?.limit || 50;
      if (poolEntry.result.jobs.length >= Math.min(requested, 12)) {
        const sliced = poolEntry.result.jobs.slice(0, requested);
        return {
          jobs: sliced,
          totalJobs: poolEntry.result.totalJobs,
          totalPages: Math.max(Math.ceil(poolEntry.result.totalJobs / requested), 1),
          currentPage: 1,
        };
      }
    }
  }
  return null;
}

/**
 * Synchronous instant cache read for individual job detail pages (/jobs/[id])!
 */
export function getCachedJobById(id: string): JobListing | null {
  if (typeof window === 'undefined' || !id) return null;
  const mem = jobByIdCache.get(id);
  if (mem && Date.now() - mem.ts < CACHE_TTL_MS) {
    return mem.job;
  }
  // Hydrate from sessionStorage pool if page was hard-refreshed
  const pool = readDefaultPoolFromSession();
  if (pool) {
    const found = pool.result.jobs.find((j) => j.id === id);
    if (found) return found;
  }
  return null;
}

export async function fetchLiveJobs(
  params?: FetchJobsParams,
  options?: { forceRefresh?: boolean; signal?: AbortSignal }
): Promise<FetchLiveJobsResult> {
  const emptyResult: FetchLiveJobsResult = {
    jobs: [],
    totalJobs: 0,
    totalPages: 0,
    currentPage: params?.page || 1,
  };

  const isBrowser = typeof window !== 'undefined';
  const key = getParamsKey(params);

  // 1. Instant cache hit
  if (isBrowser && !options?.forceRefresh) {
    const cached = getCachedJobs(params);
    if (cached && cached.jobs.length > 0) {
      return cached;
    }
    const existing = inflightList.get(key);
    if (existing) return existing;
  }

  const task = (async (): Promise<FetchLiveJobsResult> => {
    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort('timeout');
    }, 25000);

    const onExternalAbort = () => controller.abort('cancelled');
    if (options?.signal) {
      if (options.signal.aborted) {
        clearTimeout(timeoutId);
        return { ...emptyResult, aborted: true };
      }
      options.signal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
      const baseUrl = isBrowser ? window.location.origin : API_BASE_URL;
      const url = new URL(`${baseUrl}/api/jobs`);
      if (params?.search) url.searchParams.set('search', params.search);
      if (params?.category && params.category !== 'All') url.searchParams.set('category', params.category);
      if (params?.workMode && params.workMode !== 'All') url.searchParams.set('workMode', params.workMode);
      if (params?.workModes?.length) url.searchParams.set('workModes', params.workModes.join(','));
      if (params?.locations?.length) url.searchParams.set('locations', params.locations.join(','));
      if (params?.companies?.length) url.searchParams.set('companies', params.companies.join(','));
      if (params?.postedBy?.length) url.searchParams.set('postedBy', params.postedBy.join(','));
      if (params?.departments?.length) url.searchParams.set('departments', params.departments.join(','));
      if (params?.industries?.length) url.searchParams.set('industries', params.industries.join(','));
      if (params?.roleCategories?.length) url.searchParams.set('roleCategories', params.roleCategories.join(','));
      if (params?.salaries?.length) url.searchParams.set('salaries', params.salaries.join(','));
      if (params?.freshness) url.searchParams.set('freshness', String(params.freshness));
      if (params?.maxExp && params.maxExp < 15) url.searchParams.set('maxExp', String(params.maxExp));
      url.searchParams.set('page', String(params?.page || 1));
      url.searchParams.set('limit', String(params?.limit || 50));
      if (params?.sort) url.searchParams.set('sort', params.sort);

      const res = await fetch(url.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (!res.ok) {
        return { ...emptyResult, error: `Search returned status ${res.status}. Please retry.` };
      }

      const json: ApiJobsResponse = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const mappedJobs = json.data.map(mapApiJobToJobListing);
        const totalJobs = json.pagination?.totalJobs || json.totalJobs || mappedJobs.length;
        const totalPages =
          json.pagination?.totalPages || Math.ceil(totalJobs / (params?.limit || 50)) || 1;
        const result: FetchLiveJobsResult = {
          jobs: mappedJobs,
          totalJobs,
          totalPages,
          currentPage: json.pagination?.page || params?.page || 1,
        };

        if (isBrowser && mappedJobs.length > 0) {
          listCache.set(key, { result, ts: Date.now() });
          indexJobsById(mappedJobs);
          if (isDefaultFirstPage(params) && (params?.limit || 50) >= 50) {
            persistDefaultPool(result);
          }
        }
        return result;
      }
      return emptyResult;
    } catch (err: any) {
      if (controller.signal.aborted && !timedOut) {
        return { ...emptyResult, aborted: true };
      }
      if (timedOut) {
        return { ...emptyResult, error: 'Search took too long to respond. Please tap Retry.' };
      }
      return { ...emptyResult, error: err?.message || 'Database connection error' };
    } finally {
      clearTimeout(timeoutId);
      if (options?.signal) {
        options.signal.removeEventListener('abort', onExternalAbort);
      }
      if (isBrowser) inflightList.delete(key);
    }
  })();

  if (isBrowser && !options?.signal) inflightList.set(key, task);
  return task;
}

/**
 * Instant 0ms local search across every cached job in memory / sessionStorage
 * so typing in the search bar shows results on frame 0 with zero loading flash!
 */
export function searchCachedJobsLocal(query: string): JobListing[] {
  if (typeof window === 'undefined') return [];
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);

  // Dedupe across all cached entries
  const seen = new Set<string>();
  const all: JobListing[] = [];
  for (const [, entry] of listCache) {
    for (const j of entry.result.jobs) {
      if (j.id && !seen.has(j.id)) {
        seen.add(j.id);
        all.push(j);
      }
    }
  }
  const pool = readDefaultPoolFromSession();
  if (pool) {
    for (const j of pool.result.jobs) {
      if (j.id && !seen.has(j.id)) {
        seen.add(j.id);
        all.push(j);
      }
    }
  }

  return all.filter((j) => {
    const hay = `${j.title} ${j.company} ${j.location} ${(j.skills || []).join(' ')} ${(j.description || '').slice(0, 400)}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

export async function fetchLiveJobById(id: string): Promise<JobListing | null> {
  if (!id) return null;
  const isBrowser = typeof window !== 'undefined';

  if (isBrowser) {
    const cached = getCachedJobById(id);
    // Return cached job immediately ONLY if it has a full untruncated description (>700 chars)
    if (cached && cached.description && cached.description.length > 700) {
      // Silently refresh full record in background without blocking UI
      if (!inflightJob.has(id)) {
        const bg = fetch(`${window.location.origin}/api/jobs/${encodeURIComponent(id)}`, {
          headers: { Accept: 'application/json' },
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((json) => {
            if (json?.success && json?.data) {
              const mapped = mapApiJobToJobListing(json.data);
              jobByIdCache.set(id, { job: mapped, ts: Date.now() });
              return mapped;
            }
            return cached;
          })
          .catch(() => cached)
          .finally(() => inflightJob.delete(id));
        inflightJob.set(id, bg);
      }
      return cached;
    }
    const existing = inflightJob.get(id);
    if (existing) return existing;
  }

  const task = (async (): Promise<JobListing | null> => {
    try {
      const baseUrl = isBrowser ? window.location.origin : API_BASE_URL;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const res = await fetch(`${baseUrl}/api/jobs/${encodeURIComponent(id)}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (!res.ok) return null;

      const json: ApiJobDetailResponse = await res.json();
      if (json.success && json.data) {
        const mapped = mapApiJobToJobListing(json.data);
        if (isBrowser) {
          jobByIdCache.set(id, { job: mapped, ts: Date.now() });
        }
        return mapped;
      }
      return null;
    } catch {
      return null;
    } finally {
      if (isBrowser) inflightJob.delete(id);
    }
  })();

  if (isBrowser) inflightJob.set(id, task);
  return task;
}

// ============================================================================
// REAL DB-WIDE FACETS CACHE
// ============================================================================
const SS_FACETS_KEY = 'skye_jobs_facets_v1';
const SS_FACETS_TS_KEY = 'skye_jobs_facets_ts_v1';
let memFacets: { data: DbFacetsResponse; ts: number } | null = null;
let inflightFacets: Promise<DbFacetsResponse | null> | null = null;

export function getCachedJobFacets(): DbFacetsResponse | null {
  if (typeof window === 'undefined') return null;
  if (memFacets && Date.now() - memFacets.ts < CACHE_TTL_MS) return memFacets.data;
  try {
    const raw = window.sessionStorage.getItem(SS_FACETS_KEY);
    const ts = Number(window.sessionStorage.getItem(SS_FACETS_TS_KEY) || 0);
    if (raw && ts && Date.now() - ts < CACHE_TTL_MS) {
      const parsed = JSON.parse(raw) as DbFacetsResponse;
      memFacets = { data: parsed, ts };
      return parsed;
    }
  } catch {}
  return null;
}

export async function fetchJobFacets(): Promise<DbFacetsResponse | null> {
  if (typeof window === 'undefined') return null;
  const cached = getCachedJobFacets();
  if (cached) return cached;
  if (inflightFacets) return inflightFacets;

  inflightFacets = fetch(`${window.location.origin}/api/jobs/facets`, {
    headers: { Accept: 'application/json' },
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      if (json?.success && json.totalJobs >= 0) {
        const data = json as DbFacetsResponse;
        memFacets = { data, ts: Date.now() };
        try {
          window.sessionStorage.setItem(SS_FACETS_KEY, JSON.stringify(data));
          window.sessionStorage.setItem(SS_FACETS_TS_KEY, String(Date.now()));
        } catch {}
        return data;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inflightFacets = null;
    });

  return inflightFacets;
}

/**
 * Prefetches the default 80-job pool during the preloader / app boot / nav hover
 * so opening /jobs or any job detail feels instant!
 */
export function prefetchJobs(limit = 80): Promise<FetchLiveJobsResult> | null {
  if (typeof window === 'undefined') return null;
  return fetchLiveJobs({ limit, page: 1, sort: 'newest' });
}
