import { NextRequest, NextResponse } from 'next/server';
import {
  findUserByEmail,
  hashPassword,
  createUser,
  signAccessToken,
  signRefreshToken,
  setAuthCookies,
} from '@/lib/auth';
import { dbRecordLoginAudit } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, mobile } = body;

    // Validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password with bcrypt
    const passwordHash = await hashPassword(password);

    // Create user in store
    const newUser = await createUser({
      name,
      email,
      mobile: mobile || '',
      passwordHash,
    });

    // Record registration event in Neon audit log
    const ipAddress = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const userAgent = req.headers.get('user-agent') || 'unknown';
    await dbRecordLoginAudit({
      userId: newUser.id,
      emailAttempted: newUser.email,
      ipAddress,
      userAgent,
      status: 'REGISTER',
    });

    const payload = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
    };

    // 15-minute access token and 7-day refresh token
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Build response and set httpOnly cookies
    const response = NextResponse.json(
      {
        success: true,
        message: 'Account registered successfully',
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          mobile: newUser.mobile,
          savedJobIds: newUser.savedJobIds,
        },
      },
      { status: 201 }
    );

    return setAuthCookies(response, accessToken, refreshToken);
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error while creating account' },
      { status: 500 }
    );
  }
}
