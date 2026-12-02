import 'server-only';

import { cache } from 'react';
import { getMe } from '@/api/auth';
import { ApiError } from '@/lib/api';
import { getAccessToken } from '@/lib/session';
import type { User } from '@/types/user';

/**
 * The signed-in user, or `null` when there's none to show: no cookie, a
 * token the API rejects (401), or the API unreachable. Never throws, so a
 * header that shows the user can't take the whole page down.
 *
 * `cache` dedupes it within one request: the header and the page can both
 * call it and the API is asked once.
 *
 * Reads cookies, so with Cache Components a component that calls it must
 * sit inside `<Suspense>`.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return null;
  }
  try {
    return await getMe(accessToken);
  } catch (error) {
    // A rejected token is expected (expired, user deleted): no log needed.
    if (!(error instanceof ApiError && error.status === 401)) {
      console.error('getCurrentUser failed', error);
    }
    return null;
  }
});
