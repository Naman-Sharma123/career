import { NextRequest, NextResponse } from 'next/server';
import { clearAuthCookies, requireAuth } from '@/lib/auth';
import { dbRecordLoginAudit } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req).catch(() => null);
    if (user) {
      const ipAddress = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
      const userAgent = req.headers.get('user-agent') || 'unknown';
      await dbRecordLoginAudit({
        userId: user.id,
        emailAttempted: user.email,
        ipAddress,
        userAgent,
        status: 'LOGOUT',
      });
    }
  } catch {
    // Non-blocking audit log on logout
  }

  const response = NextResponse.json({
    success: true,
    message: 'Logged out successfully',
  });

  return clearAuthCookies(response);
}
