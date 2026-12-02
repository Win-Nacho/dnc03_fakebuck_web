// No `server-only` here: `proxy.ts` imports this, and Proxy isn't bundled
// as a React Server Component, so `server-only` would throw there.

/** Name of the httpOnly cookie that holds the API access token. */
export const SESSION_COOKIE = 'access_token';
