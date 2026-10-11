import { NextRequest, NextResponse } from 'next/server';
import {
  findUserByEmail,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  setAuthCookies,
} from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email ID and password are required' },
        { status: 400 }
      );
    }

    // Lookup user
    const user = findUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email ID or password' },
        { status: 401 }
      );
    }

    // Compare with bcrypt
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email ID or password' },
        { status: 401 }
      );
    }

    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
    };

    // 15-minute access token and 7-day refresh token
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const response = NextResponse.json({
      success: true,
      message: 'Logged in successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        savedJobIds: user.savedJobIds,
      },
    });

    return setAuthCookies(response, accessToken, refreshToken);
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error while logging in' },
      { status: 500 }
    );
  }
}
