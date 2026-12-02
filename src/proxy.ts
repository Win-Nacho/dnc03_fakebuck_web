import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/lib/session-cookie';

/** Pages a signed-out visitor may open. Every other page needs a session. */
const PUBLIC_PATHS = ['/login', '/register'];

/**
 * Optimistic check: only looks for the session cookie, it doesn't verify the
 * token (the API has no endpoint for that yet, and Proxy runs on every
 * request, prefetches included). The cookie expires with the token, so an
 * expired session has no cookie. Pages and actions that load private data
 * must still send the token to the API, which is the real check.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (!isPublic && !hasSession) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next.js internals and files with an extension (favicon, images).
  matcher: ['/((?!_next/static|_next/image|.*\\..*).*)'],
};
