'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlertIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { registerAction } from '@/actions/auth';
import type { ActionResult } from '@/types/action';
import {
  registerSchema,
  type RegisterFormValues,
  type RegisterInput,
} from '@/schemas/auth';

const defaultValues: RegisterFormValues = {
  displayName: '',
  email: '',
  password: '',
};

const fieldNames = Object.keys(defaultValues) as (keyof RegisterFormValues)[];

/**
 * Validates in the browser with `registerSchema`, then `registerAction`
 * validates again and creates the account. Goes to /login on success.
 */
export function RegisterForm() {
  const form = useForm<RegisterFormValues, unknown, RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues,
    // Check a field when the user leaves it, then on every change after that.
    mode: 'onTouched',
  });
  // Stays true until the action returns *and* any navigation it starts
  // finishes, unlike `formState.isSubmitting`, so the button can't be
  // clicked again while the next page loads.
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  // Errors that belong to no single field (`formError` from the action).
  const rootError = form.formState.errors.root?.message;

  function onSubmit(data: RegisterInput) {
    startTransition(async () => {
      let result: ActionResult;
      try {
        result = await registerAction(data);
      } catch (error) {
        // The call to the Next.js server itself failed: the network dropped,
        // the server is down or restarting, or the action threw. Uncaught,
        // this would bubble to the error boundary and replace the page.
        console.error('registerAction call failed', error);
        form.setError('root', {
          message: 'Something went wrong. Check your connection and try again.',
        });
        return;
      }
      if (result.ok) {
        // Inside the transition, so the button stays pending until the
        // login page has loaded. (Redirecting with `redirect()` in the
        // action would reject the call above and need `unstable_rethrow`.)
        router.push('/login');
        return;
      }
      for (const name of fieldNames) {
        const message = result.fieldErrors?.[name];
        if (message) {
          form.setError(name, { message });
        }
      }
      if (result.formError) {
        form.setError('root', { message: result.formError });
      }
    });
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      aria-busy={isPending}
    >
      {/* Disables every input and the button at once while pending. */}
      <fieldset disabled={isPending}>
        <FieldGroup>
          {rootError && (
            <Alert variant="destructive">
              <CircleAlertIcon />
              <AlertTitle>Couldn&apos;t create your account</AlertTitle>
              <AlertDescription>{rootError}</AlertDescription>
            </Alert>
          )}
          <Controller
            name="displayName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                data-disabled={isPending}
              >
                <FieldLabel htmlFor={field.name} className="sr-only">
                  Display name
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  placeholder="Display name (optional)"
                  autoComplete="name"
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                data-disabled={isPending}
              >
                <FieldLabel htmlFor={field.name} className="sr-only">
                  Email
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="email"
                  placeholder="Email address"
                  autoComplete="email"
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                data-disabled={isPending}
              >
                <FieldLabel htmlFor={field.name} className="sr-only">
                  New password
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="password"
                  placeholder="New password"
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    8–128 characters: letters, numbers, and * _ !
                  </FieldDescription>
                )}
              </Field>
            )}
          />
          <p className="text-xs text-muted-foreground">
            By clicking Sign Up, you agree to our Terms and Privacy Policy.
          </p>
          <Button type="submit" size="lg" className="w-full">
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending ? 'Signing up…' : 'Sign Up'}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
