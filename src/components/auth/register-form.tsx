import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';

/** UI only: no validation or API call yet. Fields match the API's register body. */
export function RegisterForm() {
  return (
    <form>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="displayName" className="sr-only">
            Display name
          </FieldLabel>
          <Input
            id="displayName"
            name="displayName"
            placeholder="Display name (optional)"
            autoComplete="name"
            maxLength={50}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="email" className="sr-only">
            Email
          </FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="Email address"
            autoComplete="email"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password" className="sr-only">
            New password
          </FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="New password"
            autoComplete="new-password"
          />
          <FieldDescription>
            8–128 characters: letters, numbers, and * _ !
          </FieldDescription>
        </Field>
        <p className="text-xs text-muted-foreground">
          By clicking Sign Up, you agree to our Terms and Privacy Policy.
        </p>
        <Button type="submit" size="lg" className="w-full">
          Sign Up
        </Button>
      </FieldGroup>
    </form>
  );
}
