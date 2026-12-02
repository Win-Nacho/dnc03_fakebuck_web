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
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { loginAction } from '@/actions/auth';
import type { ActionResult } from '@/types/action';
import {
  loginSchema,
  type LoginFormValues,
  type LoginInput,
} from '@/schemas/auth';

const defaultValues: LoginFormValues = {
  email: '',
  password: '',
};

const fieldNames = Object.keys(defaultValues) as (keyof LoginFormValues)[];

/**
 * Validates in the browser with `loginSchema`, then `loginAction` validates
 * again, signs in and sets the session cookie. Goes to / on success.
 */
export function LoginForm() {
  const form = useForm<LoginFormValues, unknown, LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues,
    mode: 'onTouched',
  });
  // Covers the action and the navigation to / (see register-form.tsx).
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const rootError = form.formState.errors.root?.message;

  function onSubmit(data: LoginInput) {
    startTransition(async () => {
      let result: ActionResult;
      try {
        result = await loginAction(data);
      } catch (error) {
        // The Next.js server call itself failed (network, server down).
        console.error('loginAction call failed', error);
        form.setError('root', {
          message: 'Something went wrong. Check your connection and try again.',
        });
        return;
      }
      if (result.ok) {
        router.push('/');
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
        // Let the user retype right away, as most login forms do.
        form.resetField('password');
      }
    });
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      aria-busy={isPending}
    >
      <fieldset disabled={isPending}>
        <FieldGroup>
          {rootError && (
            <Alert variant="destructive">
              <CircleAlertIcon />
              <AlertTitle>Couldn&apos;t log in</AlertTitle>
              <AlertDescription>{rootError}</AlertDescription>
            </Alert>
          )}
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
                  Password
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="password"
                  placeholder="Password"
                  autoComplete="current-password"
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Button type="submit" size="lg" className="w-full">
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending ? 'Logging in…' : 'Log in'}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
