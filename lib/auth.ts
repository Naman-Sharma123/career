import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

export interface User {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  passwordHash: string;
  savedJobIds: string[];
  createdAt: string;
}

export interface UserPayload {
  id: string;
  email: string;
  name: string;
}

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'career-jwt-access-secret-key-2026-secure-auth';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'career-jwt-refresh-secret-key-2026-secure-auth';

// Token lifetimes
export const ACCESS_TOKEN_EXPIRY = '15m'; // 15 minutes
export const REFRESH_TOKEN_EXPIRY = '7d'; // 7 days

export const ACCESS_TOKEN_MAX_AGE = 15 * 60; // 900 seconds
export const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60; // 604800 seconds

export const ACCESS_COOKIE_NAME = 'accessToken';
export const REFRESH_COOKIE_NAME = 'refreshToken';

// Cookie options
export const getCookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
});

// Password helpers with bcrypt
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Token helpers
export function signAccessToken(payload: UserPayload): string {
  return jwt.sign(payload, JWT_ACCESS_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
}

export function signRefreshToken(payload: UserPayload): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });
}

export function verifyAccessToken(token: string): UserPayload | null {
  try {
    return jwt.verify(token, JWT_ACCESS_SECRET) as UserPayload;
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string): UserPayload | null {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as UserPayload;
  } catch {
    return null;
  }
}

// User Persistence Store (file-backed JSON store in src/data/users.json)
const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// In-memory cache
let usersCache: User[] | null = null;

function ensureUsersFileExists(): User[] {
  if (usersCache) return usersCache;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf-8');
      usersCache = JSON.parse(data);
      return usersCache || [];
    }
  } catch (err) {
    console.error('Error reading users file:', err);
  }

  // Default demo user if no file exists
  usersCache = [
    {
      id: 'usr_demo_101',
      name: 'Aditi Sharma',
      email: 'demo@career.com',
      mobile: '9876543210',
      passwordHash: bcrypt.hashSync('password123', 10),
      savedJobIds: ['job-1', 'job-3'],
      createdAt: new Date().toISOString(),
    },
  ];

  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(usersCache, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error creating default users file:', err);
  }

  return usersCache;
}

function saveUsersToFile(users: User[]): void {
  usersCache = users;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving users file:', err);
  }
}

export function getAllUsers(): User[] {
  return ensureUsersFileExists();
}

export function findUserByEmail(email: string): User | undefined {
  const users = getAllUsers();
  return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
}

export function findUserById(id: string): User | undefined {
  const users = getAllUsers();
  return users.find((u) => u.id === id);
}

export function createUser(userData: {
  name: string;
  email: string;
  mobile?: string;
  passwordHash: string;
}): User {
  const users = getAllUsers();
  const newUser: User = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: userData.name.trim(),
    email: userData.email.trim().toLowerCase(),
    mobile: userData.mobile?.trim() || '',
    passwordHash: userData.passwordHash,
    savedJobIds: [],
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsersToFile(users);
  return newUser;
}

export function updateUserSavedJobs(userId: string, savedJobIds: string[]): boolean {
  const users = getAllUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) return false;

  users[index].savedJobIds = savedJobIds;
  saveUsersToFile(users);
  return true;
}

// Token Extraction helper from Request
export function getTokensFromRequest(req: Request | NextRequest): {
  accessToken: string | null;
  refreshToken: string | null;
} {
  let accessToken: string | null = null;
  let refreshToken: string | null = null;

  // 1. From NextRequest cookies if available
  if ('cookies' in req && typeof req.cookies?.get === 'function') {
    accessToken = req.cookies.get(ACCESS_COOKIE_NAME)?.value || null;
    refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value || null;
  }

  // 2. From standard Cookie header
  if (!accessToken || !refreshToken) {
    const cookieHeader = req.headers.get('cookie') || '';
    const cookieMap: Record<string, string> = {};
    cookieHeader.split(';').forEach((item) => {
      const parts = item.split('=');
      if (parts.length >= 2) {
        cookieMap[parts[0].trim()] = decodeURIComponent(parts.slice(1).join('=').trim());
      }
    });

    if (!accessToken && cookieMap[ACCESS_COOKIE_NAME]) {
      accessToken = cookieMap[ACCESS_COOKIE_NAME];
    }
    if (!refreshToken && cookieMap[REFRESH_COOKIE_NAME]) {
      refreshToken = cookieMap[REFRESH_COOKIE_NAME];
    }
  }

  // 3. Fallback from Authorization: Bearer <token>
  if (!accessToken) {
    const authHeader = req.headers.get('authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      accessToken = authHeader.substring(7).trim();
    }
  }

  return { accessToken, refreshToken };
}

/**
 * Authentication Middleware / Route helper: requireAuth
 * Verifies access token from request (or transparently attempts refresh token if valid).
 * Returns the authenticated UserPayload if valid; throws or returns null if unauthenticated.
 */
export async function requireAuth(req: Request | NextRequest): Promise<User | null> {
  const { accessToken, refreshToken } = getTokensFromRequest(req);

  if (accessToken) {
    const payload = verifyAccessToken(accessToken);
    if (payload) {
      const user = findUserById(payload.id);
      if (user) return user;
    }
  }

  // If access token is expired or missing, check refresh token
  if (refreshToken) {
    const refreshPayload = verifyRefreshToken(refreshToken);
    if (refreshPayload) {
      const user = findUserById(refreshPayload.id);
      if (user) return user;
    }
  }

  return null;
}

/**
 * Helper to set auth cookies on a NextResponse
 */
export function setAuthCookies(
  res: NextResponse,
  accessToken: string,
  refreshToken?: string
): NextResponse {
  res.cookies.set(ACCESS_COOKIE_NAME, accessToken, getCookieOptions(ACCESS_TOKEN_MAX_AGE));
  if (refreshToken) {
    res.cookies.set(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(REFRESH_TOKEN_MAX_AGE));
  }
  return res;
}

/**
 * Helper to clear auth cookies on a NextResponse (for logout)
 */
export function clearAuthCookies(res: NextResponse): NextResponse {
  res.cookies.set(ACCESS_COOKIE_NAME, '', {
    ...getCookieOptions(0),
    maxAge: 0,
    expires: new Date(0),
  });
  res.cookies.set(REFRESH_COOKIE_NAME, '', {
    ...getCookieOptions(0),
    maxAge: 0,
    expires: new Date(0),
  });
  return res;
}
