import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { RegisterForm } from './register-form';

export function RegisterCard() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Create a new account</CardTitle>
        <CardDescription>It&apos;s quick and easy.</CardDescription>
      </CardHeader>
      <CardContent>
        <RegisterForm />
      </CardContent>
      <CardFooter className="justify-center">
        <Link href="/login" className="text-primary hover:underline">
          Already have an account?
        </Link>
      </CardFooter>
    </Card>
  );
}
