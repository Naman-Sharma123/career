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
  const { id } = await params;

  try {
    const targetUrl = `${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const res = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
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

    return NextResponse.json(
      { success: false, data: null, error: `Job ${id} not found in database` },
      { status: res.status || 404 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, data: null, error: err?.message || 'Database connection error' },
      { status: 504 }
    );
  }
}
