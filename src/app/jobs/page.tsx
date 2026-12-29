'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  SlidersHorizontal,
  X,
  Briefcase,
  MapPin,
  Clock,
  Bookmark,
  ExternalLink,
  Zap,
  Sparkles,
  Share2,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SearchSuggestionsDropdown from '@/components/SearchSuggestionsDropdown';
import QuickApplyModal, { type QuickApplyJob } from '@/components/portal/QuickApplyModal';
import FilterViewMoreModal, { type FacetOption } from '@/components/jobs/FilterViewMoreModal';
import { useAuth } from '@/components/authentations';
import { JobListing } from '@/data/listingsData';
import {
  fetchLiveJobs,
  fetchLiveJobById,
  fetchJobFacets,
  getCachedJobs,
  getCachedJobFacets,
  resolveJobApplyUrl,
  searchCachedJobsLocal,
  type DbFacetsResponse,
} from '@/lib/api';
import { loadApplications, loadResumes, trackJobApplyClick } from '@/lib/career-client';
import type { StoredResume } from '@/lib/career-types';

const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];

const SALARY_BUCKETS = [
  'Not Disclosed',
  '0 – 5 LPA / <$50K',
  '5 – 10 LPA / $50K–$80K',
  '10 – 20 LPA / $80K–$120K',
  '20 – 35 LPA / $120K–$160K',
  '35+ LPA / $160K+',
];

const FRESHNESS_OPTIONS = [
  { value: '1', label: 'Last 1 day' },
  { value: '3', label: 'Last 3 days' },
  { value: '7', label: 'Last 7 days' },
  { value: '15', label: 'Last 15 days' },
  { value: '30', label: 'Last 30 days' },
];

const EXP_LEVELS = [
  { label: '0–1 yrs', value: 'Entry Level (0-1 yr)', maxYrs: 1 },
  { label: '2–4 yrs', value: 'Mid Level (2-4 yrs)', maxYrs: 4 },
  { label: '5+ yrs', value: 'Senior (5+ yrs)', maxYrs: 8 },
  { label: 'Lead / Staff', value: 'Lead / Staff', maxYrs: 15 },
];

function inferIndustry(job: JobListing): string {
  const t = `${job.company} ${job.title} ${(job.skills || []).join(' ')} ${job.description.slice(0, 260)}`.toLowerCase();
  if (/fintech|bank|payment|stripe|credit|finance|crypto|blockchain|trading/.test(t)) return 'Fintech & Banking';
  if (/ai|llm|machine learning|deep learning|openai|anthropic|nlp|computer vision/.test(t)) return 'AI & Machine Learning';
  if (/health|medical|biotech|clinical|pharma|hospital/.test(t)) return 'Healthcare & Biotech';
  if (/ecommerce|e-commerce|retail|shopify|marketplace|shopping/.test(t)) return 'E-commerce & Retail';
  if (/edtech|education|learning|university|course|student/.test(t)) return 'EdTech & Learning';
  if (/game|gaming|media|video|music|streaming|entertainment|content/.test(t)) return 'Media & Gaming';
  if (/security|cyber|cloud|aws|devops|kubernetes|infra|datadog/.test(t)) return 'Cloud & Cybersecurity';
  if (/logistics|supply chain|delivery|mobility|automotive|uber|shipping/.test(t)) return 'Logistics & Mobility';
  if (/consult|agency|outsourc|advisory/.test(t)) return 'Consulting & Services';
  return 'SaaS & Software Product';
}

function inferRoleCategory(job: JobListing): string {
  const t = `${job.title} ${(job.skills || []).join(' ')}`.toLowerCase();
  if (/frontend|front-end|react|vue|angular|ui developer/.test(t)) return 'Frontend Engineering';
  if (/backend|back-end|node|golang|django|java|api|microservices/.test(t)) return 'Backend Engineering';
  if (/full.?stack|mern|mean|next\.?js/.test(t)) return 'Full-Stack Development';
  if (/mobile|android|ios|flutter|react native|swift|kotlin/.test(t)) return 'Mobile Development';
  if (/devops|sre|platform|infrastructure|kubernetes|cloud engineer/.test(t)) return 'DevOps & Cloud';
  if (/data scien|machine learning|ml\b|ai engineer|deep learning|nlp/.test(t)) return 'AI / ML & Data Science';
  if (/data analyst|business intelligence|bi\b|sql|analytics|power bi|tableau/.test(t)) return 'Data Analytics & BI';
  if (/qa\b|quality|test|sdet|automation/.test(t)) return 'QA & Testing';
  if (/product manager|product lead|pm\b|owner/.test(t)) return 'Product Management';
  if (/ui\/ux|ux\b|designer|graphic|brand|creative/.test(t)) return 'UX & Design';
  if (/marketing|seo|growth|content|copywriter|social/.test(t)) return 'Marketing & Communication';
  if (/sales|business dev|account exec|bdr|sdr/.test(t)) return 'Sales & Business Dev';
  if (/finance|accountant|audit|payroll|tax|analyst/.test(t)) return 'Finance & Accounting';
  if (/hr\b|human resources|recruit|talent|people/.test(t)) return 'Human Resources';
  if (/customer|support|success|operations|ops\b/.test(t)) return 'Customer Success & Ops';
  if (/software|engineer|developer|architect/.test(t)) return 'Software Development';
  return 'Other Roles';
}

function inferPostedBy(job: JobListing): string {
  const provider = (job.atsProvider || '').trim();
  if (provider && provider !== 'Direct' && provider !== 'Unknown' && provider !== 'Aggregator') {
    return `${provider} (Direct ATS)`;
  }
  const url = `${job.resolvedUrl || ''} ${job.sourceUrl || ''}`.toLowerCase();
  if (url.includes('greenhouse')) return 'Greenhouse (Direct ATS)';
  if (url.includes('lever.co')) return 'Lever (Direct ATS)';
  if (url.includes('ashbyhq')) return 'Ashby (Direct ATS)';
  if (url.includes('workday')) return 'Workday (Direct ATS)';
  if (url.includes('wellfound')) return 'Wellfound';
  if (url.includes('himalayas')) return 'Himalayas';
  if (url.includes('remoteok')) return 'RemoteOK';
  if (url.includes('arbeitnow')) return 'Arbeitnow';
  if (url.includes('themuse')) return 'The Muse';
  if (url.includes('jobicy')) return 'Jobicy';
  return 'Company Careers Page';
}

function inferSalaryBucket(job: JobListing): string {
  const text = (job.salary || '').trim();
  if (!text || /competitive|not disclosed|negotiable/i.test(text)) return 'Not Disclosed';
  const nums = text.match(/\d[\d,]*/g);
  if (!nums || nums.length === 0) return 'Not Disclosed';
  const val = parseInt(nums[0].replace(/,/g, ''), 10);
  if (isNaN(val) || val <= 0) return 'Not Disclosed';

  const isInr = /₹|inr|lpa|lakh/i.test(text);
  if (isInr) {
    const lpa = val >= 100000 ? val / 100000 : val > 200 ? val / 100 : val;
    if (lpa < 5) return '0 – 5 LPA / <$50K';
    if (lpa < 10) return '5 – 10 LPA / $50K–$80K';
    if (lpa < 20) return '10 – 20 LPA / $80K–$120K';
    if (lpa < 35) return '20 – 35 LPA / $120K–$160K';
    return '35+ LPA / $160K+';
  }
  const usd = val < 500 ? val * 1000 : val;
  if (usd < 50000) return '0 – 5 LPA / <$50K';
  if (usd < 80000) return '5 – 10 LPA / $50K–$80K';
  if (usd < 120000) return '10 – 20 LPA / $80K–$120K';
  if (usd < 160000) return '20 – 35 LPA / $120K–$160K';
  return '35+ LPA / $160K+';
}

function getJobAgeDays(postedDate: string, postedAtIso?: string, nowMs: number = Date.now()): number {
  const MS_PER_DAY = 86400000;

  // Prefer the full ISO timestamp from the database whenever available
  if (postedAtIso) {
    const isoMs = Date.parse(postedAtIso);
    if (!Number.isNaN(isoMs)) {
      return Math.max(0, Math.round((nowMs - isoMs) / MS_PER_DAY));
    }
  }

  if (!postedDate) return 30;
  const trimmed = postedDate.trim();
  const lower = trimmed.toLowerCase();
  if (lower.includes('today') || lower.includes('just now') || lower.includes('hour')) return 0;
  if (lower.includes('yesterday') || lower.includes('1d') || lower.includes('1 day')) return 1;
  const dayMatch = lower.match(/(\d+)\s*d(?:ay)?s?\b/);
  if (dayMatch) return Number(dayMatch[1]);
  const weekMatch = lower.match(/(\d+)\s*w(?:eek)?s?\b/);
  if (weekMatch) return Number(weekMatch[1]) * 7;
  const monthMatch = lower.match(/(\d+)\s*mo(?:nth)?s?\b/);
  if (monthMatch) return Number(monthMatch[1]) * 30;

  // If the string already contains a 4-digit year (e.g., "Dec 23, 2026" or ISO), parse directly
  if (/\b\d{4}\b/.test(trimmed)) {
    const directMs = Date.parse(trimmed);
    if (!Number.isNaN(directMs)) {
      return Math.max(0, Math.round((nowMs - directMs) / MS_PER_DAY));
    }
  }

  // Yearless strings like "Dec 23": try current year first; if in the future (>1 day ahead), roll back 1 year
  const currentYear = new Date(nowMs).getFullYear();
  let parsedMs = Date.parse(`${trimmed} ${currentYear}`);
  if (!Number.isNaN(parsedMs)) {
    if (parsedMs - nowMs > MS_PER_DAY) {
      parsedMs = Date.parse(`${trimmed} ${currentYear - 1}`);
    }
    if (!Number.isNaN(parsedMs)) {
      return Math.max(0, Math.round((nowMs - parsedMs) / MS_PER_DAY));
    }
  }

  return 10;
}

function renderFormattedDescription(text: string) {
  const lines = (text || '').split('\n');
  const blocks: React.ReactNode[] = [];
  let listBuf: string[] = [];

  const flushList = (key: string) => {
    if (listBuf.length === 0) return;
    blocks.push(
      <ul
        key={key}
        style={{
          margin: '6px 0 14px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          color: '#343A35',
          fontSize: '0.91rem',
          lineHeight: 1.6,
        }}
      >
        {listBuf.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    );
    listBuf = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushList(`ul-${idx}`);
      return;
    }
    if (line.startsWith('## ')) {
      flushList(`ul-${idx}`);
      blocks.push(
        <h4
          key={`h-${idx}`}
          style={{
            fontSize: '1rem',
            fontWeight: 700,
            color: '#151714',
            marginTop: '16px',
            marginBottom: '6px',
          }}
        >
          {line.replace(/^##\s+/, '')}
        </h4>
      );
      return;
    }
    if (/^[•\-*]\s+/.test(line)) {
      listBuf.push(line.replace(/^[•\-*]\s+/, ''));
      return;
    }
    flushList(`ul-${idx}`);
    blocks.push(
      <p
        key={`p-${idx}`}
        style={{
          fontSize: '0.91rem',
          color: '#343A35',
          lineHeight: 1.65,
          marginBottom: '10px',
        }}
      >
        {line}
      </p>
    );
  });
  flushList('ul-end');
  return blocks;
}

function FilterGroup({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ padding: '14px 0', borderBottom: '1px solid #ECEAE3' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          padding: 0,
          color: '#151714',
          fontWeight: 700,
          fontSize: '0.9rem',
        }}
      >
        <span>{title}</span>
        {open ? <ChevronUp size={15} color="#61665F" /> : <ChevronDown size={15} color="#61665F" />}
      </button>
      {open && <div style={{ marginTop: '11px' }}>{children}</div>}
    </div>
  );
}

function CheckboxFacetList({
  options,
  selected,
  onToggle,
  onViewMore,
  maxVisible = 4,
  singleSelect = false,
}: {
  options: FacetOption[];
  selected: string[];
  onToggle: (val: string) => void;
  onViewMore?: () => void;
  maxVisible?: number;
  singleSelect?: boolean;
}) {
  const visible = options.slice(0, maxVisible);
  const showMore = onViewMore && options.length > maxVisible;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {visible.length === 0 ? (
        <span style={{ fontSize: '0.8rem', color: '#7F847C' }}>No options yet</span>
      ) : (
        visible.map((opt) => (
          <label
            key={opt.value}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              fontSize: '0.84rem',
              color: '#343A35',
              cursor: 'pointer',
            }}
            title={opt.label}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <input
                type={singleSelect ? 'radio' : 'checkbox'}
                checked={selected.includes(opt.value)}
                onChange={() => onToggle(opt.value)}
                style={{
                  accentColor: '#151714',
                  width: '15px',
                  height: '15px',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {opt.label}
              </span>
            </span>
            <span className="sig-mono" style={{ fontSize: '0.74rem', color: '#7F847C', flexShrink: 0 }}>
              ({opt.count})
            </span>
          </label>
        ))
      )}
      {showMore && (
        <button
          type="button"
          onClick={onViewMore}
          style={{
            border: 'none',
            background: 'transparent',
            color: '#2563EB',
            fontSize: '0.82rem',
            fontWeight: 700,
            textAlign: 'left',
            cursor: 'pointer',
            padding: '2px 0 0 23px',
          }}
        >
          View More
        </button>
      )}
    </div>
  );
}

type ModalKey =
  | 'workMode'
  | 'department'
  | 'location'
  | 'salary'
  | 'company'
  | 'industry'
  | 'postedBy'
  | 'roleCategory'
  | 'freshness';

function JobsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isJobSaved, toggleSaveJob, openAuthModal } = useAuth();

  const initialCategory = searchParams.get('category') || '';
  const initialQuery = searchParams.get('q') || '';
  const initialWorkMode = searchParams.get('workMode') || '';
  const initialLocations = (searchParams.get('locations') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedModes, setSelectedModes] = useState<string[]>(
    initialWorkMode && initialWorkMode !== 'All' ? [initialWorkMode] : []
  );
  const [selectedDepts, setSelectedDepts] = useState<string[]>(
    initialCategory && initialCategory !== 'All' ? [initialCategory] : []
  );
  const [selectedLocations, setSelectedLocations] = useState<string[]>(initialLocations);
  const [selectedSalaries, setSelectedSalaries] = useState<string[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [selectedPostedBy, setSelectedPostedBy] = useState<string[]>([]);
  const [selectedRoleCategories, setSelectedRoleCategories] = useState<string[]>([]);
  const [selectedFreshness, setSelectedFreshness] = useState<string[]>([]);
  const [maxExpYrs, setMaxExpYrs] = useState<number>(15);
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'salary_desc'>('featured');
  const [activeModal, setActiveModal] = useState<ModalKey | null>(null);

  const [liveJobs, setLiveJobs] = useState<JobListing[]>([]);
  const [totalJobsCount, setTotalJobsCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [databaseError, setDatabaseError] = useState<string>('');

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [jobsSearchFocused, setJobsSearchFocused] = useState(false);
  const [dbFacets, setDbFacets] = useState<DbFacetsResponse | null>(null);
  const [isServerFiltered, setIsServerFiltered] = useState(false);
  const activeRequestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Hydrate real DB-wide facets (all 42k+ live jobs) immediately from cache, then refresh
  useEffect(() => {
    const cached = getCachedJobFacets();
    if (cached) setDbFacets(cached);
    fetchJobFacets().then((data) => {
      if (data) setDbFacets(data);
    });
  }, []);

  const [resumes, setResumes] = useState<StoredResume[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());
  const [quickApplyJob, setQuickApplyJob] = useState<QuickApplyJob | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    const isAuth = Boolean(user);
    Promise.all([loadResumes(isAuth), loadApplications(isAuth)]).then(([r, a]) => {
      setResumes(r.resumes);
      setAppliedJobIds(new Set(a.applications.map((item) => item.jobId)));
    });
  }, [user]);

  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedDepts(cat && cat !== 'All' ? [cat] : []);
    const wm = searchParams.get('workMode');
    setSelectedModes(wm && wm !== 'All' ? [wm] : []);
    const q = searchParams.get('q');
    if (q !== null) setSearchQuery(q);
    const locs = searchParams.get('locations');
    if (locs !== null) {
      setSelectedLocations(
        locs
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      );
    }
  }, [searchParams]);

  const buildQueryParams = useCallback(
    (page = 1) => {
      const trimmedSearch = searchQuery.trim();
      const freshnessNum = selectedFreshness.length > 0 ? Number(selectedFreshness[0]) : null;
      return {
        search: trimmedSearch || undefined,
        workModes: selectedModes.length > 0 ? selectedModes : undefined,
        departments: selectedDepts.length > 0 ? selectedDepts : undefined,
        locations: selectedLocations.length > 0 ? selectedLocations : undefined,
        companies: selectedCompanies.length > 0 ? selectedCompanies : undefined,
        postedBy: selectedPostedBy.length > 0 ? selectedPostedBy : undefined,
        industries: selectedIndustries.length > 0 ? selectedIndustries : undefined,
        roleCategories: selectedRoleCategories.length > 0 ? selectedRoleCategories : undefined,
        salaries: selectedSalaries.length > 0 ? selectedSalaries : undefined,
        freshness: freshnessNum && freshnessNum > 0 ? freshnessNum : null,
        maxExp: maxExpYrs < 15 ? maxExpYrs : null,
        page,
        limit: 80,
        sort: sortBy === 'salary_desc' ? 'salary_desc' : 'newest',
      };
    },
    [
      searchQuery,
      selectedModes,
      selectedDepts,
      selectedLocations,
      selectedCompanies,
      selectedPostedBy,
      selectedIndustries,
      selectedRoleCategories,
      selectedSalaries,
      selectedFreshness,
      maxExpYrs,
      sortBy,
    ]
  );

  const loadJobs = useCallback(async (forceRefresh = false) => {
    const trimmedSearch = searchQuery.trim();
    const queryParams = buildQueryParams(1);

    // Cancel any previous in-flight search so stale responses never flash or error
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const reqId = ++activeRequestIdRef.current;

    // 1. Instant exact cache hit (0ms, zero spinner!)
    if (!forceRefresh) {
      const cached = getCachedJobs(queryParams);
      if (cached && cached.jobs.length > 0) {
        setLiveJobs(cached.jobs);
        setTotalJobsCount(cached.totalJobs);
        setTotalPages(cached.totalPages);
        setCurrentPage(1);
        setIsServerFiltered(true);
        setSelectedJobId((prev) =>
          prev && cached.jobs.some((j) => j.id === prev) ? prev : cached.jobs[0].id
        );
        setIsLoading(false);
        setDatabaseError('');
        return;
      }

      // 2. Instant local match from cached pool while live 42k DB filter completes!
      if (trimmedSearch) {
        const instantMatches = searchCachedJobsLocal(trimmedSearch);
        if (instantMatches.length > 0) {
          setLiveJobs(instantMatches);
          setTotalJobsCount(instantMatches.length);
          setIsServerFiltered(false);
          setSelectedJobId((prev) =>
            prev && instantMatches.some((j) => j.id === prev) ? prev : instantMatches[0].id
          );
          setIsLoading(false);
          setDatabaseError('');
        } else {
          setIsLoading(true);
          setDatabaseError('');
        }
      } else {
        setIsLoading(true);
        setDatabaseError('');
      }
    } else {
      setIsLoading(true);
      setDatabaseError('');
    }

    try {
      const res = await fetchLiveJobs(queryParams, {
        forceRefresh,
        signal: controller.signal,
      });
      // Ignore canceled or superseded requests silently
      if (res.aborted || reqId !== activeRequestIdRef.current) return;

      if (res.error && res.jobs.length === 0) {
        setDatabaseError(res.error);
      } else {
        setDatabaseError('');
        setLiveJobs(res.jobs);
        setTotalJobsCount(res.totalJobs);
        setTotalPages(res.totalPages);
        setCurrentPage(1);
        setIsServerFiltered(true);
        if (res.jobs.length > 0) {
          setSelectedJobId((prev) =>
            prev && res.jobs.some((j) => j.id === prev) ? prev : res.jobs[0].id
          );
        } else {
          setSelectedJobId(null);
        }
      }
    } catch (err: any) {
      if (controller.signal.aborted || reqId !== activeRequestIdRef.current) return;
      setDatabaseError(err?.message || 'Database connection error');
    } finally {
      if (reqId === activeRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [buildQueryParams, searchQuery]);

  // Debounce typing by 160ms while keeping filter clicks & cache hits instant
  useEffect(() => {
    const trimmed = searchQuery.trim();
    const queryParams = buildQueryParams(1);
    const cached = getCachedJobs(queryParams);
    if (!trimmed || (cached && cached.jobs.length > 0)) {
      loadJobs();
      return;
    }
    const timer = setTimeout(() => {
      loadJobs();
    }, 160);
    return () => clearTimeout(timer);
  }, [loadJobs, buildQueryParams, searchQuery]);

  // Hydrate full untruncated description when a slim list job is selected in the right panel
  useEffect(() => {
    if (!selectedJobId) return;
    const current = liveJobs.find((j) => j.id === selectedJobId);
    if (!current || (current.description && current.description.length > 700)) return;
    let active = true;
    fetchLiveJobById(selectedJobId)
      .then((full) => {
        if (!active || !full || !full.description || full.description.length <= current.description.length) {
          return;
        }
        setLiveJobs((prev) =>
          prev.map((j) => (j.id === full.id ? { ...j, description: full.description } : j))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedJobId]);

  const loadMoreJobs = async () => {
    if (isLoadingMore || currentPage >= totalPages) return;
    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      const res = await fetchLiveJobs(buildQueryParams(nextPage));
      if (res.jobs?.length > 0) {
        setLiveJobs((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...res.jobs.filter((j) => !seen.has(j.id))];
        });
        setCurrentPage(nextPage);
      }
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Use REAL database-wide counts across ALL 42k+ live jobs (falls back to loaded page until facets arrive)
  const facets = useMemo(() => {
    if (dbFacets) {
      return {
        workModeOpts: dbFacets.workModes,
        deptOpts: dbFacets.departments,
        locationOpts: dbFacets.locations,
        salaryOpts: dbFacets.salaries,
        companyOpts: dbFacets.topCompanies,
        industryOpts: dbFacets.industries,
        postedByOpts: dbFacets.postedBy,
        roleCategoryOpts: dbFacets.roleCategories,
        freshnessOpts: dbFacets.freshness,
      };
    }

    const buildMap = (arr: string[]): FacetOption[] => {
      const counts = new Map<string, number>();
      for (const item of arr) {
        const clean = item.trim();
        if (!clean) continue;
        counts.set(clean, (counts.get(clean) || 0) + 1);
      }
      return Array.from(counts.entries())
        .map(([label, count]) => ({ value: label, label, count }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    };

    const workModeOpts = WORK_MODES.map((m) => ({
      value: m,
      label: m === 'On-site' ? 'Work from office' : m,
      count: liveJobs.filter((j) => j.workMode === m).length,
    }));

    const deptOpts = buildMap(liveJobs.map((j) => j.category));
    const locationOpts = buildMap(
      liveJobs.flatMap((j) =>
        (j.location || '')
          .split(/[;,]/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 2 && s.length <= 34)
      )
    );
    const salaryOpts = SALARY_BUCKETS.map((b) => ({
      value: b,
      label: b,
      count: liveJobs.filter((j) => inferSalaryBucket(j) === b).length,
    })).filter((o) => o.count > 0 || o.value !== 'Not Disclosed');

    const companyOpts = buildMap(liveJobs.map((j) => j.company));
    const industryOpts = buildMap(liveJobs.map(inferIndustry));
    const postedByOpts = buildMap(liveJobs.map(inferPostedBy));
    const roleCategoryOpts = buildMap(liveJobs.map(inferRoleCategory));
    const freshnessOpts = FRESHNESS_OPTIONS.map((f) => ({
      value: f.value,
      label: f.label,
      count: liveJobs.filter((j) => getJobAgeDays(j.postedDate, j.postedAtIso) <= Number(f.value)).length,
    }));

    return {
      workModeOpts,
      deptOpts,
      locationOpts,
      salaryOpts,
      companyOpts,
      industryOpts,
      postedByOpts,
      roleCategoryOpts,
      freshnessOpts,
    };
  }, [dbFacets, liveJobs]);

  const filteredJobs = useMemo(() => {
    // When PostgreSQL already applied all filters across the 42k+ DB, trust the exact server result!
    const baseList = isServerFiltered
      ? liveJobs
      : (() => {
          const maxDays = selectedFreshness.length > 0 ? Number(selectedFreshness[0]) : null;
          return liveJobs.filter((job) => {
            if (selectedModes.length > 0 && !selectedModes.includes(job.workMode)) return false;
            if (selectedDepts.length > 0 && !selectedDepts.includes(job.category)) return false;
            if (selectedLocations.length > 0) {
              const locLower = (job.location || '').toLowerCase();
              if (!selectedLocations.some((l) => locLower.includes(l.toLowerCase()))) return false;
            }
            if (selectedCompanies.length > 0 && !selectedCompanies.includes(job.company)) return false;
            if (maxDays !== null && getJobAgeDays(job.postedDate, job.postedAtIso) > maxDays) return false;
            if (searchQuery.trim()) {
              const q = searchQuery.toLowerCase();
              const hit =
                job.title.toLowerCase().includes(q) ||
                job.company.toLowerCase().includes(q) ||
                job.location.toLowerCase().includes(q) ||
                (job.skills || []).some((s) => s.toLowerCase().includes(q));
              if (!hit) return false;
            }
            return true;
          });
        })();

    return [...baseList].sort((a, b) => {
      if (sortBy === 'salary_desc') return b.salaryMin - a.salaryMin;
      if (sortBy === 'newest') return getJobAgeDays(a.postedDate, a.postedAtIso) - getJobAgeDays(b.postedDate, b.postedAtIso);
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
  }, [
    liveJobs,
    isServerFiltered,
    selectedModes,
    selectedDepts,
    selectedLocations,
    selectedCompanies,
    selectedFreshness,
    searchQuery,
    sortBy,
  ]);

  const selectedJob = useMemo(
    () => filteredJobs.find((j) => j.id === selectedJobId) || filteredJobs[0] || null,
    [filteredJobs, selectedJobId]
  );

  const toggleArr = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedModes([]);
    setSelectedDepts([]);
    setSelectedLocations([]);
    setSelectedSalaries([]);
    setSelectedCompanies([]);
    setSelectedIndustries([]);
    setSelectedPostedBy([]);
    setSelectedRoleCategories([]);
    setSelectedFreshness([]);
    setMaxExpYrs(15);
    setSortBy('featured');
    router.push('/jobs');
  };

  const handleBookmark = async (e: React.MouseEvent, jobId: string) => {
    e.stopPropagation();
    if (!user) {
      openAuthModal('login');
      return;
    }
    await toggleSaveJob(jobId);
  };

  const handleExternalApply = async (job: JobListing) => {
    if (!user) {
      openAuthModal('login');
      return;
    }
    setResolvingId(job.id);
    try {
      const resolved = await resolveJobApplyUrl(job.id);
      const url =
        resolved?.resolvedUrl ||
        job.resolvedUrl ||
        job.sourceUrl ||
        `/api/jobs/${encodeURIComponent(job.id)}/apply`;
      // Track external careers-site click in Neon DB (non-blocking)
      trackJobApplyClick({
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        workMode: job.workMode,
        sourceUrl: job.sourceUrl,
        applyUrl: url,
        atsProvider: resolved?.atsProvider || job.atsProvider || 'Direct',
        applyType: 'external_site',
        sourcePage: '/jobs',
      }).catch(() => {});
      window.open(url, '_blank', 'noopener,noreferrer');
    } finally {
      setResolvingId(null);
    }
  };

  const handleShare = async (job: JobListing) => {
    try {
      const url = `${window.location.origin}/jobs?q=${encodeURIComponent(job.title)}`;
      await navigator.clipboard.writeText(url);
      setCopiedId(job.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const activeFilterCount =
    selectedModes.length +
    selectedDepts.length +
    selectedLocations.length +
    selectedSalaries.length +
    selectedCompanies.length +
    selectedIndustries.length +
    selectedPostedBy.length +
    selectedRoleCategories.length +
    selectedFreshness.length +
    (maxExpYrs < 15 ? 1 : 0);

  // Modal configuration for "View More" across every filter group
  const modalConfig: Record<
    ModalKey,
    {
      title: string;
      options: FacetOption[];
      selected: string[];
      singleSelect?: boolean;
      apply: (next: string[]) => void;
    }
  > = {
    workMode: {
      title: 'Work mode',
      options: facets.workModeOpts,
      selected: selectedModes,
      apply: setSelectedModes,
    },
    department: {
      title: 'Department',
      options: facets.deptOpts,
      selected: selectedDepts,
      apply: setSelectedDepts,
    },
    location: {
      title: 'Location',
      options: facets.locationOpts,
      selected: selectedLocations,
      apply: setSelectedLocations,
    },
    salary: {
      title: 'Salary',
      options: facets.salaryOpts,
      selected: selectedSalaries,
      apply: setSelectedSalaries,
    },
    company: {
      title: 'Top Companies',
      options: facets.companyOpts,
      selected: selectedCompanies,
      apply: setSelectedCompanies,
    },
    industry: {
      title: 'Industry',
      options: facets.industryOpts,
      selected: selectedIndustries,
      apply: setSelectedIndustries,
    },
    postedBy: {
      title: 'Posted by',
      options: facets.postedByOpts,
      selected: selectedPostedBy,
      apply: setSelectedPostedBy,
    },
    roleCategory: {
      title: 'Role Category',
      options: facets.roleCategoryOpts,
      selected: selectedRoleCategories,
      apply: setSelectedRoleCategories,
    },
    freshness: {
      title: 'Freshness',
      options: facets.freshnessOpts,
      selected: selectedFreshness,
      singleSelect: true,
      apply: setSelectedFreshness,
    },
  };

  const currentModal = activeModal ? modalConfig[activeModal] : null;

  return (
    <div className="sig-paper-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', color: '#151714' }}>
      <Header onOpenSearch={(q) => setSearchQuery(q || '')} />

      <main
        style={{
          flex: 1,
          maxWidth: '1460px',
          width: '100%',
          margin: '0 auto',
          padding: '20px 18px 60px',
        }}
      >
        {/* Top Search + Sort + Mobile Filters Trigger */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 300px', maxWidth: '560px' }}>
            <div
              style={{
                flex: 1,
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #DCD7CA',
                borderRadius: '999px',
                padding: '9px 14px',
                boxShadow: '0 2px 8px rgba(21,23,20,0.04)',
              }}
            >
              <Search size={16} color="#555E57" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setJobsSearchFocused(true)}
                onBlur={() => setTimeout(() => setJobsSearchFocused(false), 120)}
                placeholder="Search title, company, skill, or city..."
                autoComplete="off"
                style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '0.9rem', color: '#151714' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#7F847C', display: 'inline-flex' }}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
              <SearchSuggestionsDropdown
                query={searchQuery}
                visible={jobsSearchFocused}
                mode="jobs"
                theme="light"
                onSelectSuggestion={(val) => {
                  setSearchQuery(val);
                  setJobsSearchFocused(false);
                }}
                onSelectJob={(job) => {
                  setSelectedJobId(job.id);
                  setLiveJobs((prev) =>
                    prev.some((j) => j.id === job.id) ? prev : [job, ...prev]
                  );
                  setJobsSearchFocused(false);
                  if (typeof window !== 'undefined' && window.innerWidth <= 860) {
                    setMobileDetailOpen(true);
                  }
                }}
                onClose={() => setJobsSearchFocused(false)}
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="jobs-mobile-bar"
              style={{
                alignItems: 'center',
                gap: '6px',
                padding: '9px 14px',
                borderRadius: '999px',
                border: '1px solid #DCD7CA',
                backgroundColor: activeFilterCount > 0 ? '#E2FC55' : '#FFFFFF',
                color: '#151714',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <SlidersHorizontal size={15} />
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.86rem', color: '#525750', fontWeight: 500 }}>
              1 – {filteredJobs.length} of{' '}
              <strong style={{ color: '#151714' }}>
                {(totalJobsCount || filteredJobs.length).toLocaleString()}
              </strong>{' '}
              jobs
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{
                padding: '8px 12px',
                borderRadius: '999px',
                border: '1px solid #DCD7CA',
                backgroundColor: '#FFFFFF',
                color: '#151714',
                fontSize: '0.83rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <option value="featured">Sort: Recommended</option>
              <option value="newest">Sort: Newest</option>
              <option value="salary_desc">Sort: Highest Salary</option>
            </select>
          </div>
        </div>

        {/* 3-COLUMN LAYOUT */}
        <div className="jobs-layout">
          {/* COLUMN 1: FULL NAUKRI-STYLE FILTERS SIDEBAR */}
          <aside
            className={`jobs-filter-col ${mobileFilterOpen ? 'is-open' : ''}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileFilterOpen(false);
            }}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2DDD2',
                borderRadius: '18px',
                padding: '18px 18px 10px',
                boxShadow: '0 2px 10px rgba(21,23,20,0.04)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: '12px',
                  borderBottom: '1px solid #ECEAE3',
                }}
              >
                <span style={{ fontSize: '1.02rem', fontWeight: 700, color: '#151714' }}>
                  All Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#2563EB',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                      }}
                    >
                      <RotateCcw size={12} /> Clear
                    </button>
                  )}
                  <button
                    type="button"
                    className="jobs-mobile-bar"
                    onClick={() => setMobileFilterOpen(false)}
                    style={{
                      border: '1px solid #E2DDD2',
                      background: '#F7F5EF',
                      borderRadius: '50%',
                      width: '30px',
                      height: '30px',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                    aria-label="Close filters"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* 1. Work mode */}
              <FilterGroup title="Work mode">
                <CheckboxFacetList
                  options={facets.workModeOpts}
                  selected={selectedModes}
                  onToggle={(v) => setSelectedModes((prev) => toggleArr(prev, v))}
                  onViewMore={() => setActiveModal('workMode')}
                />
              </FilterGroup>

              {/* 2. Experience */}
              <FilterGroup title="Experience">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <span
                      className="sig-mono"
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: '999px',
                        backgroundColor: '#151714',
                        color: '#E2FC55',
                      }}
                    >
                      {maxExpYrs >= 15 ? 'Any' : `0–${maxExpYrs} Yrs`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={maxExpYrs}
                    onChange={(e) => setMaxExpYrs(Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#151714', cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#7F847C' }}>
                    <span>0 Yrs</span>
                    <span>Any</span>
                  </div>
                </div>
              </FilterGroup>

              {/* 3. Department */}
              <FilterGroup title="Department">
                <CheckboxFacetList
                  options={facets.deptOpts}
                  selected={selectedDepts}
                  onToggle={(v) => setSelectedDepts((prev) => toggleArr(prev, v))}
                  onViewMore={() => setActiveModal('department')}
                />
              </FilterGroup>

              {/* 4. Top Companies */}
              <FilterGroup title="Top Companies">
                <CheckboxFacetList
                  options={facets.companyOpts}
                  selected={selectedCompanies}
                  onToggle={(v) => setSelectedCompanies((prev) => toggleArr(prev, v))}
                  onViewMore={() => setActiveModal('company')}
                />
              </FilterGroup>

              {/* 5. Industry */}
              <FilterGroup title="Industry">
                <CheckboxFacetList
                  options={facets.industryOpts}
                  selected={selectedIndustries}
                  onToggle={(v) => setSelectedIndustries((prev) => toggleArr(prev, v))}
                  onViewMore={() => setActiveModal('industry')}
                />
              </FilterGroup>

              {/* 6. Posted by */}
              <FilterGroup title="Posted by" defaultOpen={false}>
                <CheckboxFacetList
                  options={facets.postedByOpts}
                  selected={selectedPostedBy}
                  onToggle={(v) => setSelectedPostedBy((prev) => toggleArr(prev, v))}
                  onViewMore={() => setActiveModal('postedBy')}
                />
              </FilterGroup>

              {/* 7. Role Category */}
              <FilterGroup title="Role Category" defaultOpen={false}>
                <CheckboxFacetList
                  options={facets.roleCategoryOpts}
                  selected={selectedRoleCategories}
                  onToggle={(v) => setSelectedRoleCategories((prev) => toggleArr(prev, v))}
                  onViewMore={() => setActiveModal('roleCategory')}
                />
              </FilterGroup>

              {/* 8. Salary */}
              <FilterGroup title="Salary" defaultOpen={false}>
                <CheckboxFacetList
                  options={facets.salaryOpts}
                  selected={selectedSalaries}
                  onToggle={(v) => setSelectedSalaries((prev) => toggleArr(prev, v))}
                  onViewMore={() => setActiveModal('salary')}
                />
              </FilterGroup>

              {/* 9. Location */}
              <FilterGroup title="Location" defaultOpen={false}>
                <CheckboxFacetList
                  options={facets.locationOpts}
                  selected={selectedLocations}
                  onToggle={(v) => setSelectedLocations((prev) => toggleArr(prev, v))}
                  onViewMore={() => setActiveModal('location')}
                />
              </FilterGroup>

              {/* 10. Freshness (at the end) */}
              <FilterGroup title="Freshness" defaultOpen={false}>
                <CheckboxFacetList
                  options={facets.freshnessOpts}
                  selected={selectedFreshness}
                  singleSelect
                  onToggle={(v) =>
                    setSelectedFreshness((prev) => (prev.includes(v) ? [] : [v]))
                  }
                  onViewMore={() => setActiveModal('freshness')}
                />
              </FilterGroup>
            </div>
          </aside>

          {/* COLUMN 2: JOBS FEED LIST */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0 }}>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2DDD2',
                    borderRadius: '16px',
                    padding: '18px',
                    height: '148px',
                  }}
                >
                  <div className="sig-skeleton" style={{ width: '65%', height: '18px', marginBottom: '10px' }} />
                  <div className="sig-skeleton" style={{ width: '42%', height: '13px', marginBottom: '12px' }} />
                  <div className="sig-skeleton" style={{ width: '88%', height: '12px' }} />
                </div>
              ))
            ) : databaseError && filteredJobs.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #FCA5A5',
                  borderRadius: '16px',
                  padding: '32px 20px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontWeight: 700, color: '#B91C1C', marginBottom: '6px' }}>
                  Unable to load jobs
                </div>
                <p style={{ fontSize: '0.86rem', color: '#555E57', marginBottom: '14px' }}>
                  {databaseError}
                </p>
                <button type="button" onClick={() => loadJobs(true)} className="sig-btn-primary" style={{ padding: '9px 18px', fontSize: '0.84rem' }}>
                  Retry
                </button>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2DDD2',
                  borderRadius: '16px',
                  padding: '40px 20px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '6px' }}>
                  No matching jobs
                </div>
                <p style={{ fontSize: '0.86rem', color: '#61665F', marginBottom: '14px' }}>
                  Try adjusting your filters or clearing your search.
                </p>
                <button type="button" onClick={handleResetFilters} className="sig-btn-secondary" style={{ padding: '8px 16px', fontSize: '0.84rem' }}>
                  Reset filters
                </button>
              </div>
            ) : (
              <>
                {filteredJobs.map((job) => {
                  const isSelected = selectedJob?.id === job.id;
                  const saved = isJobSaved(job.id);
                  const applied = appliedJobIds.has(job.id);
                  return (
                    <div
                      key={job.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedJobId(job.id);
                        if (window.innerWidth <= 860) setMobileDetailOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedJobId(job.id);
                          if (window.innerWidth <= 860) setMobileDetailOpen(true);
                        }
                      }}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '16px',
                        padding: '18px',
                        border: isSelected ? '2px solid #151714' : '1px solid #E2DDD2',
                        boxShadow: isSelected
                          ? '0 10px 28px rgba(21,23,20,0.1)'
                          : '0 2px 8px rgba(21,23,20,0.03)',
                        cursor: 'pointer',
                        transition: 'border-color 0.14s ease, box-shadow 0.14s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '5px' }}>
                            <span
                              style={{
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: '6px',
                                backgroundColor: applied ? '#DCFCE7' : '#EEF6FF',
                                color: applied ? '#166534' : '#1D4ED8',
                              }}
                            >
                              {applied ? '✓ Applied' : 'Easily apply'}
                            </span>
                            <span className="sig-mono" style={{ fontSize: '0.68rem', color: '#61665F' }}>
                              {job.postedDate}
                            </span>
                          </div>
                          <h3 style={{ fontSize: '1.04rem', fontWeight: 700, color: '#151714', lineHeight: 1.28, marginBottom: '2px' }}>
                            {job.title}
                          </h3>
                          <div style={{ fontSize: '0.84rem', color: '#4B504A', fontWeight: 500 }}>
                            {job.company}
                          </div>
                        </div>

                        <div
                          style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '11px',
                            background: job.logoColor || '#151714',
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: '0.86rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {job.companyInitials || job.company.slice(0, 2).toUpperCase()}
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', fontSize: '0.8rem', color: '#555E57' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Briefcase size={13} /> {job.experience}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={13} /> {job.location}
                        </span>
                      </div>

                      {job.salary && (
                        <div>
                          <span
                            style={{
                              display: 'inline-flex',
                              padding: '3px 9px',
                              borderRadius: '7px',
                              backgroundColor: '#ECFDF3',
                              color: '#166534',
                              fontSize: '0.77rem',
                              fontWeight: 700,
                            }}
                          >
                            {job.salary}
                          </span>
                        </div>
                      )}

                      <p
                        style={{
                          fontSize: '0.8rem',
                          color: '#61665F',
                          lineHeight: 1.45,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {job.description}
                      </p>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', paddingTop: '6px' }}>
                        <div style={{ fontSize: '0.73rem', color: '#737B75', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {(job.skills || []).slice(0, 4).join('  ·  ')}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleBookmark(e, job.id)}
                          aria-label={saved ? 'Remove bookmark' : 'Save job'}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            border: 'none',
                            background: 'transparent',
                            color: saved ? '#151714' : '#61665F',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            flexShrink: 0,
                          }}
                        >
                          <Bookmark size={14} fill={saved ? '#E2FC55' : 'none'} />
                          {saved ? 'Saved' : 'Save'}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {currentPage < totalPages && (
                  <div style={{ textAlign: 'center', padding: '12px 0' }}>
                    <button
                      type="button"
                      onClick={loadMoreJobs}
                      disabled={isLoadingMore}
                      className="sig-btn-primary"
                      style={{ padding: '11px 24px', borderRadius: '999px', fontSize: '0.88rem' }}
                    >
                      {isLoadingMore ? 'Loading more...' : 'Load more jobs'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* COLUMN 3: STICKY JOB DETAILS & APPLY PANEL */}
          <section
            className={`jobs-detail-col ${mobileDetailOpen && selectedJob ? 'is-open' : ''}`}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2DDD2',
              borderRadius: '20px',
              boxShadow: '0 6px 24px rgba(21,23,20,0.06)',
            }}
          >
            {!selectedJob ? (
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '40px',
                  textAlign: 'center',
                  color: '#737B75',
                }}
              >
                <Briefcase size={34} style={{ opacity: 0.4, marginBottom: '12px' }} />
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#151714' }}>
                  Select a job to preview
                </div>
                <p style={{ fontSize: '0.86rem', marginTop: '4px' }}>
                  Full description, requirements, and instant apply appear right here.
                </p>
              </div>
            ) : (
              <>
                <div
                  style={{
                    padding: '22px 24px 18px',
                    borderBottom: '1px solid #ECEAE3',
                    backgroundColor: '#FFFFFF',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{ minWidth: 0 }}>
                      <h2 style={{ fontSize: 'clamp(1.25rem, 2.2vw, 1.55rem)', fontWeight: 800, color: '#151714', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                        {selectedJob.title}
                      </h2>
                      <div style={{ fontSize: '0.9rem', color: '#3F443D', marginTop: '5px', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                        <strong style={{ textDecoration: 'underline', textUnderlineOffset: '2px' }}>
                          {selectedJob.company}
                        </strong>
                        <span>·</span>
                        <span>{selectedJob.location}</span>
                      </div>
                      <div style={{ fontSize: '0.86rem', color: '#525750', marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                        {selectedJob.salary && <strong style={{ color: '#166534' }}>{selectedJob.salary}</strong>}
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={13} /> {selectedJob.workMode}
                        </span>
                        <span>{selectedJob.experience}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="jobs-detail-close"
                      onClick={() => setMobileDetailOpen(false)}
                      aria-label="Close job details"
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '1px solid #E2DDD2',
                        backgroundColor: '#F7F5EF',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '16px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) {
                          openAuthModal('login');
                          return;
                        }
                        setQuickApplyJob({
                          id: selectedJob.id,
                          title: selectedJob.title,
                          company: selectedJob.company,
                          location: selectedJob.location,
                          salary: selectedJob.salary,
                          workMode: selectedJob.workMode,
                          sourceUrl: selectedJob.sourceUrl,
                          resolvedUrl: selectedJob.resolvedUrl,
                          atsProvider: selectedJob.atsProvider,
                          description: selectedJob.description,
                        });
                      }}
                      style={{
                        padding: '10px 20px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: appliedJobIds.has(selectedJob.id) ? '#166534' : '#151714',
                        color: appliedJobIds.has(selectedJob.id) ? '#FFFFFF' : '#E2FC55',
                        fontSize: '0.88rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      {appliedJobIds.has(selectedJob.id) ? (
                        <>
                          <Check size={15} /> Applied
                        </>
                      ) : (
                        <>
                          <Zap size={15} fill="#E2FC55" /> Quick Apply
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExternalApply(selectedJob)}
                      disabled={resolvingId === selectedJob.id}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #D5D0C3',
                        backgroundColor: '#FFFFFF',
                        color: '#151714',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      {resolvingId === selectedJob.id ? 'Opening...' : 'Apply on Site'}
                      <ExternalLink size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleBookmark(e, selectedJob.id)}
                      aria-label="Save job"
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        border: '1px solid #D5D0C3',
                        backgroundColor: isJobSaved(selectedJob.id) ? '#E2FC55' : '#FAF8F4',
                        color: '#151714',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Bookmark size={16} fill={isJobSaved(selectedJob.id) ? '#151714' : 'none'} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShare(selectedJob)}
                      aria-label="Copy link"
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        border: '1px solid #D5D0C3',
                        backgroundColor: '#FAF8F4',
                        color: '#151714',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      {copiedId === selectedJob.id ? <Check size={16} color="#166534" /> : <Share2 size={16} />}
                    </button>

                    <Link
                      href={`/resume?targetTitle=${encodeURIComponent(selectedJob.title)}&company=${encodeURIComponent(selectedJob.company)}&jd=${encodeURIComponent(selectedJob.description.slice(0, 1200))}`}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: '1px solid #D5E89B',
                        backgroundColor: '#F3FDE0',
                        color: '#2F480E',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <Sparkles size={14} /> Tailor Resume
                    </Link>
                  </div>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '22px 24px 36px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px', marginBottom: '20px' }}>
                    {[
                      { label: 'Category', value: selectedJob.category },
                      { label: 'Industry', value: inferIndustry(selectedJob) },
                      { label: 'Posted By', value: inferPostedBy(selectedJob) },
                      { label: 'Posted', value: selectedJob.postedDate },
                    ].map((meta) => (
                      <div
                        key={meta.label}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '12px',
                          backgroundColor: '#F7F4EC',
                          border: '1px solid #E8E3D8',
                        }}
                      >
                        <div style={{ fontSize: '0.7rem', color: '#737B75', fontWeight: 600 }}>
                          {meta.label}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#151714', fontWeight: 700, marginTop: '2px' }}>
                          {meta.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  {selectedJob.skills?.length > 0 && (
                    <div style={{ marginBottom: '20px' }}>
                      <h4 style={{ fontSize: '0.94rem', fontWeight: 700, color: '#151714', marginBottom: '8px' }}>
                        Skills &amp; Tags
                      </h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {selectedJob.skills.map((s) => (
                          <span
                            key={s}
                            style={{
                              padding: '5px 11px',
                              borderRadius: '999px',
                              backgroundColor: '#F2EFE6',
                              border: '1px solid #E2DDD2',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              color: '#2B302B',
                            }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#151714', marginBottom: '8px' }}>
                      About the Role
                    </h4>
                    {renderFormattedDescription(selectedJob.description)}
                  </div>

                  {selectedJob.responsibilities?.length > 0 && (
                    <div style={{ marginTop: '14px' }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#151714', marginBottom: '6px' }}>
                        Key Responsibilities
                      </h4>
                      <ul style={{ margin: '0 0 0 20px', fontSize: '0.9rem', color: '#343A35', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        {selectedJob.responsibilities.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedJob.requirements?.length > 0 && (
                    <div style={{ marginTop: '14px' }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#151714', marginBottom: '6px' }}>
                        Requirements
                      </h4>
                      <ul style={{ margin: '0 0 0 20px', fontSize: '0.9rem', color: '#343A35', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        {selectedJob.requirements.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      <Footer />

      {/* Searchable Multi-Column "View More" Filter Modal */}
      <FilterViewMoreModal
        isOpen={Boolean(currentModal)}
        title={currentModal?.title || ''}
        options={currentModal?.options || []}
        selected={currentModal?.selected || []}
        singleSelect={currentModal?.singleSelect}
        onApply={(next) => currentModal?.apply(next)}
        onClose={() => setActiveModal(null)}
      />

      <QuickApplyModal
        job={quickApplyJob}
        resumes={resumes}
        isAuthenticated={Boolean(user)}
        onClose={() => setQuickApplyJob(null)}
        onApplied={(jobId) => {
          setAppliedJobIds((prev) => new Set(prev).add(jobId));
          setQuickApplyJob(null);
        }}
      />
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div className="sig-paper-bg" style={{ minHeight: '100vh' }} />}>
      <JobsContent />
    </Suspense>
  );
}
