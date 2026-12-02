import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { LoginForm } from './login-form';

export function LoginCard() {
  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4">
        <LoginForm />
        <Link
          href="/forgot-password"
          className="text-center text-sm text-primary hover:underline"
        >
          Forgotten password?
        </Link>
        <Separator />
      </CardContent>
      <CardFooter className="justify-center">
        <Button
          variant="secondary"
          size="lg"
          render={<Link href="/register" />}
          nativeButton={false}
        >
          Create new account
        </Button>
      </CardFooter>
    </Card>
  );
}
