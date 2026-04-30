'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Kbd } from '@hub/ui';
import { initialLoginState, sendMagicLink } from './actions.ts';

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size="md" className="w-full" disabled={pending}>
      {pending ? 'Enviando magic link...' : 'Entrar com magic link'}
    </Button>
  );
}

interface LoginFormProps {
  nextPath: string;
  callbackError: string | null;
}

export function LoginForm({ nextPath, callbackError }: LoginFormProps) {
  const [state, formAction] = useActionState(sendMagicLink, initialLoginState);
  const visibleError =
    state.status === 'error'
      ? state.message
      : callbackError === 'auth_callback_failed'
        ? 'O link expirou ou é inválido. Solicite um novo acesso.'
        : null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl items-center justify-center px-6 py-14">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-3">
          <Badge variant="accent" className="w-fit">
            Hub Auth
          </Badge>
          <CardTitle className="font-display text-3xl font-light tracking-tight">Acessar Hub</CardTitle>
          <CardDescription>
            Digite seu e-mail e enviaremos um link seguro para autenticação.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="next" value={nextPath} />

            <div className="space-y-2">
              <label htmlFor="email" className="text-[13px] font-medium text-[var(--color-fg-muted)]">
                E-mail
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="voce@codacomunidade.com"
                required
                autoComplete="email"
              />
            </div>

            <SubmitButton />
          </form>

          {state.status === 'success' ? (
            <Badge variant="success" className="w-full justify-center py-2 text-center">
              {state.message}
            </Badge>
          ) : null}

          {visibleError ? (
            <Badge variant="danger" className="w-full justify-center py-2 text-center">
              {visibleError}
            </Badge>
          ) : null}

          <p className="text-center text-xs text-[var(--color-fg-subtle)]">
            Próxima fase: TOTP 2FA para <Kbd>owner/admin</Kbd>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
