import { NextRequest, NextResponse } from 'next/server';
import {
  getTokensFromRequest,
  verifyRefreshToken,
  findUserById,
  signAccessToken,
  setAuthCookies,
} from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { refreshToken } = getTokensFromRequest(req);

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Refresh token not provided' },
        { status: 401 }
      );
    }

    const payload = verifyRefreshToken(refreshToken);
    if (!payload) {
      return NextResponse.json(
        { error: 'Refresh token is invalid or expired. Please login again.' },
        { status: 401 }
      );
    }

    const user = await findUserById(payload.id);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 401 }
      );
    }

    // Generate fresh 15-minute access token
    const newAccessToken = signAccessToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Token refreshed successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        savedJobIds: user.savedJobIds,
      },
    });

    // Set new access token cookie (retains existing refresh token)
    return setAuthCookies(response, newAccessToken);
  } catch (error) {
    console.error('Refresh token error:', error);
    return NextResponse.json(
      { error: 'Internal server error while refreshing token' },
      { status: 500 }
    );
  }
}
