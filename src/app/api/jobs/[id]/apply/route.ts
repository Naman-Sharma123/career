import { NextRequest, NextResponse } from 'next/server';
import { resolveJobFromNeon } from '@/lib/neon-jobs';
import { requireAuth } from '@/lib/auth';
import { dbRecordApplyEvent } from '@/lib/db';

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
  const ipAddress =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    '127.0.0.1';
  const userAgent = req.headers.get('user-agent') || 'unknown';

  // Require signed-in account before redirecting to employer site
  const user = await requireAuth(req).catch(() => null);
  if (!user) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('next', `/jobs/${encodeURIComponent(id)}`);
    return NextResponse.redirect(loginUrl, 302);
  }

  let targetUrl: string | null = null;
  let jobTitle: string | null = null;
  let company: string | null = null;
  let atsProvider: string | null = null;

  try {
    const neonResolved = await resolveJobFromNeon(id);
    if (neonResolved?.data) {
      targetUrl = neonResolved.data.resolvedUrl || neonResolved.data.sourceUrl || null;
      jobTitle = neonResolved.data.title || null;
      company = neonResolved.data.company || null;
      atsProvider = neonResolved.data.atsProvider || null;
    }
  } catch {
    // Fall through to remote API
  }

  if (!targetUrl) {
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
        targetUrl = json?.data?.resolvedUrl || json?.data?.sourceUrl || null;
        jobTitle = jobTitle || json?.data?.title || null;
        company = company || json?.data?.company || null;
        atsProvider = atsProvider || json?.data?.atsProvider || null;
      }
    } catch {
      // Ignore and fallback
    }
  }

  // Track external careers-site redirect click in Neon DB
  try {
    await dbRecordApplyEvent({
      userId: user.id,
      isRegistered: true,
      applicantName: user.name || null,
      applicantEmail: user.email || null,
      applicantPhone: user.mobile || null,
      jobId: id,
      jobTitle,
      company,
      atsProvider,
      applyType: 'external_site',
      applyUrl: targetUrl,
      sourcePage: req.headers.get('referer') || '/api/jobs/apply',
      ipAddress,
      userAgent,
    });
  } catch {
    // Never block user redirect if tracking fails
  }

  if (targetUrl) {
    return NextResponse.redirect(targetUrl, 302);
  }
  return NextResponse.redirect(`${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}/apply`, 302);
}
