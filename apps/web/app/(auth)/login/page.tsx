import type { Metadata } from 'next';
import { LoginForm } from './login-form.tsx';
import { normalizeNextPath } from '@/lib/supabase/navigation.ts';

interface LoginPageProps {
  searchParams?: {
    next?: string;
    error?: string;
  };
}

export const metadata: Metadata = {
  title: 'Login',
  description: 'Acesso ao Hub via magic link.',
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  const nextPath = normalizeNextPath(searchParams?.next);
  const callbackError = searchParams?.error ?? null;

  return <LoginForm nextPath={nextPath} callbackError={callbackError} />;
}
