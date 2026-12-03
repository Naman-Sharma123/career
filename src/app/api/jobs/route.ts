import { NextRequest, NextResponse } from 'next/server';

const REMOTE_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_URL ||
  'https://skye-careers.onrender.com'
).replace(/\/$/, '');

// In-memory cache for live database responses to prevent redundant slow roundtrips
interface CacheEntry {
  data: any;
  timestamp: number;
}
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60 * 1000; // 1 minute

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const requestedLimit = parseInt(searchParams.get('limit') || '50', 10);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const search = searchParams.get('search');
  const category = searchParams.get('category');
  const workMode = searchParams.get('workMode');
  const sort = searchParams.get('sort');

  const cacheKey = req.nextUrl.search || 'default';
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return NextResponse.json(cached.data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        'X-Cache': 'HIT',
      },
    });
  }

  try {
    const targetUrl = new URL(`${REMOTE_API_URL}/api/jobs`);
    targetUrl.searchParams.set('limit', String(Math.min(requestedLimit, 100)));
    targetUrl.searchParams.set('page', String(page));
    let effectiveSearch = search?.trim() || '';
    if (!effectiveSearch) {
      if (category && category !== 'All') {
        const catLower = category.toLowerCase();
        if (catLower.includes('engineer') || catLower.includes('tech')) {
          effectiveSearch = 'engineer';
        } else if (catLower.includes('ai') || catLower.includes('data')) {
          effectiveSearch = 'data';
        } else if (catLower.includes('product') || catLower.includes('design')) {
          effectiveSearch = 'design';
        } else if (catLower.includes('growth') || catLower.includes('marketing')) {
          effectiveSearch = 'marketing';
        } else if (catLower.includes('operation') || catLower.includes('finance')) {
          effectiveSearch = 'finance';
        }
      } else if (workMode && workMode.toLowerCase() === 'remote') {
        effectiveSearch = 'remote';
      }
    }

    if (effectiveSearch) targetUrl.searchParams.set('search', effectiveSearch);
    if (category && category !== 'All') targetUrl.searchParams.set('category', category);
    if (workMode && workMode !== 'All') targetUrl.searchParams.set('workMode', workMode);
    if (sort) targetUrl.searchParams.set('sort', sort);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s timeout for live database

    const res = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`[Database API] Remote API returned status ${res.status}`);
      return NextResponse.json(
        {
          success: false,
          data: [],
          totalJobs: 0,
          error: `Database responded with status ${res.status}`,
        },
        { status: res.status }
      );
    }

    const data = await res.json();
    if (data && data.success) {
      cache.set(cacheKey, { data, timestamp: Date.now() });
      return NextResponse.json(data, {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
          'X-Cache': 'MISS',
        },
      });
    }

    return NextResponse.json(
      { success: false, data: [], totalJobs: 0, error: 'Invalid database response structure' },
      { status: 502 }
    );
  } catch (err: any) {
    console.error('[Database API] Fetch error:', err?.message || err);
    return NextResponse.json(
      {
        success: false,
        data: [],
        totalJobs: 0,
        error: err?.name === 'AbortError' ? 'Database query timed out' : 'Failed to connect to database',
      },
      { status: 504 }
    );
  }
}
