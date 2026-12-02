import 'server-only';

import axios, { isAxiosError } from 'axios';
import { z } from 'zod';
import type { ApiErrorBody, ApiErrorDetail } from '@/types/api';

/** Fails at startup with a clear message instead of on the first request. */
const API_URL = z
  .url('API_URL must be a valid URL (set it in .env.local)')
  .parse(process.env.API_URL);

/**
 * Every failed call rejects with this, whether the API answered with an
 * error status or could not be reached at all.
 */
export class ApiError extends Error {
  constructor(
    /** HTTP status; 503 when the API did not respond. */
    readonly status: number,
    /** API error code, e.g. `EMAIL_ALREADY_REGISTERED`. */
    readonly code: string,
    message: string,
    readonly details: ApiErrorDetail[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function isApiErrorBody(body: unknown): body is ApiErrorBody {
  return (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof (body as ApiErrorBody).error?.code === 'string'
  );
}

function toApiError(error: unknown): ApiError {
  if (!isAxiosError(error)) {
    return new ApiError(500, 'UNKNOWN_ERROR', 'Something went wrong');
  }
  const { response } = error;
  if (!response) {
    return new ApiError(503, 'API_UNREACHABLE', 'Cannot reach the server');
  }
  if (isApiErrorBody(response.data)) {
    const { code, message, details } = response.data.error;
    return new ApiError(response.status, code, message, details);
  }
  return new ApiError(response.status, 'UNKNOWN_ERROR', error.message);
}

/**
 * Server-only client for the NestJS API (the BFF calls this; the browser
 * never does). Read the payload from `res.data.data`.
 *
 * @example
 * const res = await api.post<ApiSuccess<User>>('/auth/register', body);
 * const user = res.data.data;
 */
export const api = axios.create({
  baseURL: API_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(undefined, (error: unknown) =>
  Promise.reject(toApiError(error)),
);

/** Field errors keyed by field name, for react-hook-form's `setError`. */
export function toFieldErrors(error: ApiError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const { field, message } of error.details) {
    if (field && !(field in fields)) {
      fields[field] = message;
    }
  }
  return fields;
}
