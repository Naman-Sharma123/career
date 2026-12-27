import { NextRequest, NextResponse } from 'next/server';
import { queryJobsFromNeon } from '@/lib/neon-jobs';

const REMOTE_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_URL ||
  'https://skye-careers.onrender.com'
).replace(/\/$/, '');

interface CacheEntry {
  data: any;
  timestamp: number;
}
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes

function parseList(val: string | null): string[] {
  if (!val) return [];
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const requestedLimit = parseInt(sp.get('limit') || '50', 10);
  const page = parseInt(sp.get('page') || '1', 10);
  const search = sp.get('search')?.trim() || '';
  const category = sp.get('category');
  const workMode = sp.get('workMode');
  const sort = sp.get('sort') || 'newest';

  const workModes = parseList(sp.get('workModes'));
  const locations = parseList(sp.get('locations'));
  const companies = parseList(sp.get('companies'));
  const postedBy = parseList(sp.get('postedBy'));
  const departments = parseList(sp.get('departments'));
  const industries = parseList(sp.get('industries'));
  const roleCategories = parseList(sp.get('roleCategories'));
  const salaryBuckets = parseList(sp.get('salaries'));
  const freshnessParam = sp.get('freshness');
  const freshnessDays = freshnessParam ? parseInt(freshnessParam, 10) : null;
  const maxExpParam = sp.get('maxExp');
  const maxExpYrs = maxExpParam ? parseInt(maxExpParam, 10) : null;

  // Backward compat: single category param maps to departments
  if (category && category !== 'All' && departments.length === 0) {
    departments.push(category);
  }

  const cacheKey = req.nextUrl.search || 'default';
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return NextResponse.json(cached.data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
        'X-Cache': 'HIT',
      },
    });
  }

  // 1. FAST PATH: Direct Neon PostgreSQL query across ALL 42k+ live jobs
  try {
    const neonResult = await queryJobsFromNeon({
      search,
      page,
      limit: requestedLimit,
      sort,
      workMode: workMode && workMode !== 'All' ? workMode : '',
      workModes,
      locations,
      companies,
      postedBy,
      departments,
      industries,
      roleCategories,
      freshnessDays: Number.isFinite(freshnessDays) ? freshnessDays : null,
      maxExpYrs: Number.isFinite(maxExpYrs) ? maxExpYrs : null,
      salaryBuckets,
    });

    if (neonResult) {
      cache.set(cacheKey, { data: neonResult, timestamp: Date.now() });
      return NextResponse.json(neonResult, {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
          'X-Data-Source': 'neon-direct',
        },
      });
    }
  } catch (dbErr: any) {
    console.error('[Neon Direct] Error:', dbErr?.message || dbErr);
  }

  // 2. Fallback: remote Express API
  try {
    const targetUrl = new URL(`${REMOTE_API_URL}/api/jobs`);
    targetUrl.searchParams.set('limit', String(Math.min(requestedLimit, 100)));
    targetUrl.searchParams.set('page', String(page));
    if (search) targetUrl.searchParams.set('search', search);
    if (category && category !== 'All') targetUrl.searchParams.set('category', category);
    if (workMode && workMode !== 'All') targetUrl.searchParams.set('workMode', workMode);
    if (sort) targetUrl.searchParams.set('sort', sort);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.success) {
        cache.set(cacheKey, { data, timestamp: Date.now() });
        return NextResponse.json(data, {
          status: 200,
          headers: {
            'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
            'X-Data-Source': 'remote-api',
          },
        });
      }
    }
  } catch {
    // Ignore and return 504 below
  }

  return NextResponse.json(
    {
      success: false,
      data: [],
      totalJobs: 0,
      error: 'Unable to reach Neon database or jobs API',
    },
    { status: 504 }
  );
}
