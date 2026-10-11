import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect the saved-jobs frontend route
  if (pathname.startsWith('/saved-jobs')) {
    const accessToken = request.cookies.get('accessToken')?.value;
    const refreshToken = request.cookies.get('refreshToken')?.value;

    // If neither access token nor refresh token is present, redirect to login
    if (!accessToken && !refreshToken) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Job browsing, internship browsing, home page, login, and signup remain public
  return NextResponse.next();
}

export const config = {
  matcher: ['/saved-jobs/:path*', '/saved-jobs'],
};
