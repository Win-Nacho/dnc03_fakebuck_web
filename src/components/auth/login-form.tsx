import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/** UI only: no validation or API call yet. Fields match the API's login body. */
export function LoginForm() {
  return (
    <form>
      <FieldGroup>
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
            Password
          </FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Password"
            autoComplete="current-password"
          />
        </Field>
        <Button type="submit" size="lg" className="w-full">
          Log in
        </Button>
      </FieldGroup>
    </form>
  );
}
