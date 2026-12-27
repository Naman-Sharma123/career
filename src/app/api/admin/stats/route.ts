import { NextResponse } from 'next/server';
import { dbGetPlatformStats } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = await dbGetPlatformStats();
    return NextResponse.json(
      { success: true, generatedAt: new Date().toISOString(), ...stats },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err: any) {
    console.error('[GET /api/admin/stats]', err);
    return NextResponse.json(
      { success: false, error: 'Failed to compute platform stats' },
      { status: 500 }
    );
  }
}
