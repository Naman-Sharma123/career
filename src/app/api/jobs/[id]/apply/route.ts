import { NextRequest, NextResponse } from 'next/server';
import { resolveJobFromNeon } from '@/lib/neon-jobs';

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
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(`${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}/resolve`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      const targetUrl = json?.data?.resolvedUrl || json?.data?.sourceUrl;
      if (targetUrl) {
        return NextResponse.redirect(targetUrl, 302);
      }
    }
  } catch {
    // Fall through to Neon direct lookup
  }

  try {
    const neonResolved = await resolveJobFromNeon(id);
    const targetUrl = neonResolved?.data?.resolvedUrl || neonResolved?.data?.sourceUrl;
    if (targetUrl) {
      return NextResponse.redirect(targetUrl, 302);
    }
  } catch {
    // Ignore and fallback
  }

  return NextResponse.redirect(`${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}/apply`, 302);
}
