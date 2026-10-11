import { NextRequest, NextResponse } from 'next/server';

const REMOTE_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_URL ||
  'https://skye-careers.onrender.com'
).replace(/\/$/, '');

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const requestedLimit = parseInt(searchParams.get('limit') || '100', 10);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const workMode = searchParams.get('workMode');
    const sort = searchParams.get('sort');

    // If requestedLimit > 100 (e.g. 200, 500, or batch fetch)
    if (requestedLimit > 100) {
      const numPagesToFetch = Math.min(Math.ceil(requestedLimit / 100), 5); // Up to 500 per batch
      const pagePromises = Array.from({ length: numPagesToFetch }, (_, i) => {
        const u = new URL(`${REMOTE_API_URL}/api/jobs`);
        u.searchParams.set('limit', '100');
        u.searchParams.set('page', String(page + i));
        if (search) u.searchParams.set('search', search);
        if (category && category !== 'All') u.searchParams.set('category', category);
        if (workMode && workMode !== 'All') u.searchParams.set('workMode', workMode);
        if (sort) u.searchParams.set('sort', sort);
        return fetch(u.toString(), {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
      });

      const results = await Promise.all(pagePromises);
      let combinedData: any[] = [];
      let totalJobs = 0;
      let totalPages = 1;

      for (const res of results) {
        if (res && res.success && Array.isArray(res.data)) {
          combinedData.push(...res.data);
          if (res.pagination) {
            totalJobs = res.pagination.totalJobs;
            totalPages = res.pagination.totalPages;
          }
        }
      }

      return NextResponse.json(
        {
          success: true,
          data: combinedData.slice(0, requestedLimit),
          pagination: {
            page,
            limit: requestedLimit,
            totalJobs: totalJobs || combinedData.length,
            totalPages,
          },
        },
        {
          status: 200,
          headers: {
            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
          },
        }
      );
    }

    // Default: fetch up to 100 jobs directly
    const targetUrl = new URL(`${REMOTE_API_URL}/api/jobs`);
    targetUrl.searchParams.set('limit', String(Math.min(requestedLimit || 100, 100)));
    targetUrl.searchParams.set('page', String(page));
    if (search) targetUrl.searchParams.set('search', search);
    if (category && category !== 'All') targetUrl.searchParams.set('category', category);
    if (workMode && workMode !== 'All') targetUrl.searchParams.set('workMode', workMode);
    if (sort) targetUrl.searchParams.set('sort', sort);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 14000);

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
      console.warn(`[API Proxy] Remote jobs API returned status ${res.status}`);
      return NextResponse.json({ success: true, data: [], pagination: { totalJobs: 0 } }, { status: 200 });
    }

    const data = await res.json();
    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (err: any) {
    console.warn('[API Proxy] Error fetching jobs from remote backend:', err?.message || err);
    return NextResponse.json(
      { success: true, data: [], pagination: { totalJobs: 0 }, message: 'Backend warming up' },
      { status: 200 }
    );
  }
}
