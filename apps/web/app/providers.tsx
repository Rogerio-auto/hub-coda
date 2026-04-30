'use client';

import { TrpcReactProvider } from '@/lib/trpc/react.tsx';
import type { ReactNode } from 'react';

export function AppProviders({ children }: { children: ReactNode }) {
  return <TrpcReactProvider>{children}</TrpcReactProvider>;
}
