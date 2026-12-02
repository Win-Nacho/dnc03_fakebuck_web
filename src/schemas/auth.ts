import { z } from 'zod';

/**
 * Same rules and messages as the API's `credential-fields.ts`, so a value
 * the form accepts is one the API accepts too. Change both together.
 */
export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Email must be a valid email address'));

export const passwordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(
    /^[A-Za-z0-9*_!]+$/,
    'Password may only contain letters, digits, and the special characters * _ !',
  );

export const registerSchema = z.object({
  // The input is '' when left blank; the API rejects '', so send undefined.
  // `.optional()` lets already-parsed values (undefined) parse again, as the
  // Server Action does with what the form sends.
  displayName: z
    .string()
    .trim()
    .max(50, 'Display name must be at most 50 characters')
    .optional()
    .transform((name) => name || undefined),
  email: emailField,
  password: passwordField,
});

export const loginSchema = z.object({
  email: emailField,
  password: passwordField,
});

/** What the form fields hold (for `useForm` default values). */
export type RegisterFormValues = z.input<typeof registerSchema>;
/** What gets sent to `POST /auth/register` after parsing. */
export type RegisterInput = z.output<typeof registerSchema>;

export type LoginFormValues = z.input<typeof loginSchema>;
export type LoginInput = z.output<typeof loginSchema>;
