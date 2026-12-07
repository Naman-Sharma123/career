import { NextRequest, NextResponse } from 'next/server';
import { queryJobByIdFromNeon } from '@/lib/neon-jobs';

const REMOTE_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_URL ||
  'https://skye-careers.onrender.com'
).replace(/\/$/, '');

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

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
        return NextResponse.json(data, { status: 200 });
      }
    }
  } catch {
    // Fall through to Neon direct lookup
  }

  try {
    const neonData = await queryJobByIdFromNeon(id);
    if (neonData) {
      return NextResponse.json(neonData, { status: 200 });
    }
  } catch (err: any) {
    console.error('[Neon Job Detail Fallback] Error:', err?.message || err);
  }

  return NextResponse.json(
    { success: false, data: null, error: `Job ${id} not found in database` },
    { status: 404 }
  );
}
