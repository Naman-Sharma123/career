import { NextRequest, NextResponse } from 'next/server';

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
    const res = await fetch(`${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}/resolve`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    if (res.ok) {
      const json = await res.json();
      const targetUrl = json?.data?.resolvedUrl || json?.data?.sourceUrl;
      if (targetUrl) {
        return NextResponse.redirect(targetUrl, 302);
      }
    }

    return NextResponse.redirect(`${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}/apply`, 302);
  } catch {
    return NextResponse.redirect(`${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}/apply`, 302);
  }
}
