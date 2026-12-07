import { NextRequest, NextResponse } from 'next/server';
import { resolveJobFromNeon } from '@/lib/neon-jobs';

const REMOTE_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_URL ||
  'https://skye-careers.onrender.com'
).replace(/\/$/, '');

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const force = req.nextUrl.searchParams.get('force') === 'true' ? '?force=true' : '';

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(`${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}/resolve${force}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data?.success) return NextResponse.json(data, { status: 200 });
    }
  } catch {
    // Fall through to Neon direct lookup
  }

  try {
    const neonResolved = await resolveJobFromNeon(id);
    if (neonResolved) {
      return NextResponse.json(neonResolved, { status: 200 });
    }
  } catch (err: any) {
    console.error('[Neon Resolve Fallback] Error:', err?.message || err);
  }

  return NextResponse.json(
    { success: false, message: 'Failed to resolve job URL' },
    { status: 404 }
  );
}
