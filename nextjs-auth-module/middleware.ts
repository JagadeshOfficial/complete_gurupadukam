import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'guru_padukam_production_access_secret_key_2026'
);

const JWT_REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET || 'guru_padukam_production_refresh_secret_key_2026'
);

// Define protected route prefixes
const PROTECTED_ROUTES = ['/dashboard', '/profile', '/settings', '/orders', '/bookings'];

// Define authentication-only routes (redirect to dashboard if already logged in)
const AUTH_ROUTES = ['/login', '/register'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  const accessToken = request.cookies.get('gp_access_token')?.value;
  const refreshToken = request.cookies.get('gp_refresh_token')?.value;

  let isValidSession = false;

  if (accessToken) {
    try {
      await jwtVerify(accessToken, JWT_SECRET);
      isValidSession = true;
    } catch (e) {
      // Access token expired, try validating refresh token
      if (refreshToken) {
        try {
          await jwtVerify(refreshToken, JWT_REFRESH_SECRET);
          isValidSession = true;
        } catch (err) {
          isValidSession = false;
        }
      }
    }
  } else if (refreshToken) {
    try {
      await jwtVerify(refreshToken, JWT_REFRESH_SECRET);
      isValidSession = true;
    } catch (err) {
      isValidSession = false;
    }
  }

  // 1. Redirect unauthenticated users trying to access protected routes
  if (isProtectedRoute && !isValidSession) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Redirect authenticated users trying to access login/register routes
  if (isAuthRoute && isValidSession) {
    const dashboardUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/profile/:path*', '/settings/:path*', '/login', '/register'],
};
