import type { Metadata } from 'next';
import { RegisterCard } from '@/components/auth/register-card';

export const metadata: Metadata = {
  title: 'Sign up for Fakebuck',
};

export default function RegisterPage() {
  return <RegisterCard />;
}
