import 'server-only';

import { api } from '@/lib/api';
import type { LoginInput, RegisterInput } from '@/schemas/auth';
import type { ApiSuccess } from '@/types/api';
import type { LoginResult } from '@/types/auth';
import type { User } from '@/types/user';

/**
 * `POST /auth/register`: creates an account. Does not sign the user in.
 *
 * @throws {ApiError} e.g. 409 `EMAIL_ALREADY_REGISTERED`, 400 `VALIDATION_FAILED`,
 * 503 `API_UNREACHABLE`.
 */
export async function registerUser(input: RegisterInput): Promise<User> {
  const res = await api.post<ApiSuccess<User>>('/auth/register', input);
  return res.data.data;
}

/**
 * `POST /auth/login`: checks the credentials and issues an access token.
 *
 * @throws {ApiError} e.g. 401 `INVALID_CREDENTIALS`, 400 `VALIDATION_FAILED`,
 * 503 `API_UNREACHABLE`.
 */
export async function loginUser(input: LoginInput): Promise<LoginResult> {
  const res = await api.post<ApiSuccess<LoginResult>>('/auth/login', input);
  return res.data.data;
}
