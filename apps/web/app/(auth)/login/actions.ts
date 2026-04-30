'use server';

import { z } from 'zod';
import { headers } from 'next/headers';
import { createSupabaseServerClient } from '@/lib/supabase/server.ts';
import { normalizeNextPath } from '@/lib/supabase/navigation.ts';

const magicLinkSchema = z.object({
  email: z.string().email('Informe um e-mail válido.'),
  next: z.string().optional(),
});

export interface LoginState {
  status: 'idle' | 'success' | 'error';
  message: string;
}

export const initialLoginState: LoginState = {
  status: 'idle',
  message: '',
};

export async function sendMagicLink(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = magicLinkSchema.safeParse({
    email: formData.get('email'),
    next: formData.get('next'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      message: parsed.error.issues[0]?.message ?? 'Não foi possível validar os dados do formulário.',
    };
  }

  const supabase = await createSupabaseServerClient();
  const headerStore = await headers();
  const origin =
    headerStore.get('origin') ?? process.env['APP_URL'] ?? 'http://localhost:3000';
  const nextPath = normalizeNextPath(parsed.data.next);

  const callbackUrl = new URL('/auth/callback', origin);
  callbackUrl.searchParams.set('next', nextPath);

  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: callbackUrl.toString(),
    },
  });

  if (error) {
    return {
      status: 'error',
      message: 'Não conseguimos enviar o magic link agora. Tente novamente em instantes.',
    };
  }

  return {
    status: 'success',
    message: 'Magic link enviado. Verifique seu e-mail para concluir o login.',
  };
}
