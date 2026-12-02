import type { User } from './user';

/** `data` of a successful `POST /auth/login`. */
export interface LoginResult {
  /** JWT to send as `Authorization: Bearer <accessToken>`. Don't decode it. */
  accessToken: string;
  tokenType: 'Bearer';
  /** Seconds until `accessToken` expires. */
  expiresIn: number;
  user: User;
}
