'use server';

import { z } from 'zod';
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

/**
 * Validates the sign-up form on the server. Not connected to the API yet.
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

  // TODO: call `register(parsed.data)` from '@/services/auth' and map ApiError.
  return { ok: true };
}
