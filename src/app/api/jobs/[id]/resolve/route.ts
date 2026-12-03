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
  const force = req.nextUrl.searchParams.get('force') === 'true' ? '?force=true' : '';

  try {
    const res = await fetch(`${REMOTE_API_URL}/api/jobs/${encodeURIComponent(id)}/resolve${force}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    const data = await res.json().catch(() => ({ success: false }));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Failed to resolve job URL' },
      { status: 502 }
    );
  }
}
