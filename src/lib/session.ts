import 'server-only';

import { cookies } from 'next/headers';
import { SESSION_COOKIE } from './session-cookie';

/**
 * Stores the API access token in an httpOnly cookie, so page scripts can't
 * read it. The cookie expires with the token, so an expired session simply
 * has no cookie.
 *
 * Call only from a Server Action or Route Handler (where cookies can be set).
 */
export async function createSession(accessToken: string, expiresIn: number) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, accessToken, {
    httpOnly: true,
    // Browsers drop Secure cookies on plain http://localhost in dev.
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: expiresIn,
  });
}

/** The access token for API calls, or `undefined` when signed out. */
export async function getAccessToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value;
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
