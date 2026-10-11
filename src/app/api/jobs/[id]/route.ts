import { NextRequest, NextResponse } from 'next/server';

const REMOTE_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_URL ||
  'https://skye-careers.onrender.com'
).replace(/\/$/, '');

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const targetUrl = `${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const res = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return NextResponse.json({ success: false, data: null }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch (err: any) {
    console.warn(`[API Proxy] Error fetching job by id:`, err?.message || err);
    return NextResponse.json({ success: false, data: null }, { status: 200 });
  }
}
