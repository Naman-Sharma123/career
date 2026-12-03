import { NextRequest, NextResponse } from 'next/server';
import {
  findUserByEmail,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  setAuthCookies,
} from '@/lib/auth';
import { dbRecordLoginAudit } from '@/lib/db';

export async function POST(req: NextRequest) {
  const ipAddress = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
  const userAgent = req.headers.get('user-agent') || 'unknown';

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
    const user = await findUserByEmail(email);
    if (!user) {
      await dbRecordLoginAudit({
        emailAttempted: email,
        ipAddress,
        userAgent,
        status: 'INVALID_CREDENTIALS',
      });
      return NextResponse.json(
        { error: 'Invalid email ID or password' },
        { status: 401 }
      );
    }

    // Compare with bcrypt
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      await dbRecordLoginAudit({
        userId: user.id,
        emailAttempted: email,
        ipAddress,
        userAgent,
        status: 'INVALID_CREDENTIALS',
      });
      return NextResponse.json(
        { error: 'Invalid email ID or password' },
        { status: 401 }
      );
    }

    // Record successful login audit
    await dbRecordLoginAudit({
      userId: user.id,
      emailAttempted: email,
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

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
