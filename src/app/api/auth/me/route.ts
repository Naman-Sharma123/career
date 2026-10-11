import { NextRequest, NextResponse } from 'next/server';
import {
  requireAuth,
  signAccessToken,
  setAuthCookies,
} from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);

    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // Refresh access token if active session is ongoing
    const newAccessToken = signAccessToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        savedJobIds: user.savedJobIds || [],
      },
    });

    return setAuthCookies(response, newAccessToken);
  } catch (error) {
    console.error('Auth /me error:', error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
