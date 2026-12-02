'use server';

import { z } from 'zod';
import { loginUser, registerUser } from '@/api/auth';
import { ApiError, toFieldErrors } from '@/lib/api';
import { createSession, deleteSession } from '@/lib/session';
import { loginSchema, registerSchema } from '@/schemas/auth';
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

/** Result for input that failed the schema. */
function invalidInputResult(error: z.ZodError): ActionResult {
  const fieldErrors = zodFieldErrors(error);
  // A body that isn't an object has no field to point at.
  return Object.keys(fieldErrors).length > 0
    ? { ok: false, fieldErrors }
    : { ok: false, formError: 'Invalid form data. Please try again.' };
}

/** API errors every form handles the same way. */
function commonApiErrorResult(error: ApiError, action: string): ActionResult {
  switch (error.code) {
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
      console.error(`${action} failed`, error);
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
    return invalidInputResult(parsed.error);
  }

  try {
    await registerUser(parsed.data);
    return { ok: true };
  } catch (error) {
    // Anything else is a bug, not an API answer: let Next.js report it.
    if (!(error instanceof ApiError)) {
      throw error;
    }
    if (error.code === 'EMAIL_ALREADY_REGISTERED') {
      return {
        ok: false,
        fieldErrors: { email: 'This email is already registered' },
      };
    }
    return commonApiErrorResult(error, 'registerAction');
  }
}

/**
 * Validates the login form, checks the credentials with the API and stores
 * the access token in an httpOnly cookie. The form navigates on success.
 */
export async function loginAction(values: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return invalidInputResult(parsed.error);
  }

  try {
    const { accessToken, expiresIn } = await loginUser(parsed.data);
    await createSession(accessToken, expiresIn);
    return { ok: true };
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    if (error.code === 'INVALID_CREDENTIALS') {
      // One message for both cases, as the API does: saying which field is
      // wrong would reveal whether the email has an account.
      return { ok: false, formError: 'Incorrect email or password.' };
    }
    return commonApiErrorResult(error, 'loginAction');
  }
}

/**
 * Signs out by deleting the session cookie. The API has no logout (its
 * tokens are stateless JWTs), so a copied token stays valid until it
 * expires. The caller navigates to /login.
 */
export async function logoutAction(): Promise<ActionResult> {
  await deleteSession();
  return { ok: true };
}
