'use server';

import { z } from 'zod';
import { registerUser } from '@/api/auth';
import { ApiError, toFieldErrors } from '@/lib/api';
import { registerSchema } from '@/schemas/auth';
import type { ActionResult } from '@/types/action';

/** First message per field from a failed zod parse. */
function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const [field, messages] of Object.entries(
    z.flattenError(error).fieldErrors,
  )) {
    const first = (messages as string[] | undefined)?.[0];
    if (first) {
      fields[field] = first;
    }
  }
  return fields;
}

/** Turns an API failure into errors the sign-up form can show. */
function registerErrorResult(error: ApiError): ActionResult {
  switch (error.code) {
    case 'EMAIL_ALREADY_REGISTERED':
      return {
        ok: false,
        fieldErrors: { email: 'This email is already registered' },
      };
    case 'VALIDATION_FAILED': {
      const fieldErrors = toFieldErrors(error);
      return Object.keys(fieldErrors).length > 0
        ? { ok: false, fieldErrors }
        : { ok: false, formError: error.message };
    }
    case 'API_UNREACHABLE':
      return {
        ok: false,
        formError: 'Cannot reach the server. Please try again.',
      };
    default:
      console.error('registerAction failed', error);
      return {
        ok: false,
        formError: 'Something went wrong. Please try again.',
      };
  }
}

/**
 * Validates the sign-up form on the server, then creates the account
 * through the API.
 *
 * `values` is typed `unknown` because anyone can call a Server Action
 * directly with any body: the browser's checks can't be trusted.
 */
export async function registerAction(values: unknown): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors = zodFieldErrors(parsed.error);
    // A body that isn't an object has no field to point at.
    return Object.keys(fieldErrors).length > 0
      ? { ok: false, fieldErrors }
      : { ok: false, formError: 'Invalid form data. Please try again.' };
  }

  try {
    await registerUser(parsed.data);
    return { ok: true };
  } catch (error) {
    // Anything else is a bug, not an API answer: let Next.js report it.
    if (!(error instanceof ApiError)) {
      throw error;
    }
    return registerErrorResult(error);
  }
}
