import { NextRequest, NextResponse } from 'next/server';
import { queryJobByIdFromNeon } from '@/lib/neon-jobs';

const REMOTE_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_URL ||
  'https://skye-careers.onrender.com'
).replace(/\/$/, '');

const detailCache = new Map<string, { data: any; ts: number }>();
const DETAIL_TTL_MS = 5 * 60 * 1000;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const cached = detailCache.get(id);
  if (cached && Date.now() - cached.ts < DETAIL_TTL_MS) {
    return NextResponse.json(cached.data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=180, stale-while-revalidate=600',
        'X-Cache': 'HIT',
      },
    });
  }

  // 1. FAST PATH: Direct Neon PostgreSQL lookup (instant single PK query)
  try {
    const neonData = await queryJobByIdFromNeon(id);
    if (neonData) {
      detailCache.set(id, { data: neonData, ts: Date.now() });
      return NextResponse.json(neonData, {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=180, stale-while-revalidate=600',
          'X-Data-Source': 'neon-direct',
        },
      });
    }
  } catch (err: any) {
    console.error('[Neon Job Detail] Error:', err?.message || err);
  }

  // 2. Fallback: remote Express API
  try {
    const targetUrl = `${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(targetUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.data) {
        detailCache.set(id, { data, ts: Date.now() });
        return NextResponse.json(data, {
          status: 200,
          headers: {
            'Cache-Control': 'public, s-maxage=180, stale-while-revalidate=600',
            'X-Data-Source': 'remote-api',
          },
        });
      }
    }
  } catch {
    // Fall through to 404
  }

  return NextResponse.json(
    { success: false, data: null, error: `Job ${id} not found in database` },
    { status: 404 }
  );
}
