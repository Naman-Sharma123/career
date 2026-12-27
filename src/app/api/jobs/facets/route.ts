import { NextResponse } from 'next/server';
import { queryJobFacetsFromNeon } from '@/lib/neon-jobs';

export const dynamic = 'force-dynamic';

let cachedFacets: { data: any; ts: number } | null = null;
const FACETS_TTL_MS = 5 * 60 * 1000; // 5 minutes

export async function GET() {
  if (cachedFacets && Date.now() - cachedFacets.ts < FACETS_TTL_MS) {
    return NextResponse.json(cachedFacets.data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'X-Cache': 'HIT',
      },
    });
  }

  try {
    const facets = await queryJobFacetsFromNeon();
    if (!facets) {
      return NextResponse.json({ success: false, error: 'Database unavailable' }, { status: 503 });
    }
    const payload = { success: true, ...facets };
    cachedFacets = { data: payload, ts: Date.now() };
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'X-Data-Source': 'neon-direct',
      },
    });
  } catch (err: any) {
    console.error('[GET /api/jobs/facets]', err?.message || err);
    return NextResponse.json({ success: false, error: 'Failed to load filter facets' }, { status: 500 });
  }
}
