'use client';

import { FormEvent, Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, Lock, UserRound } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin } from '@/hooks/useAuth';
import { DEFAULT_PROJECT_ID } from '@/lib/constants';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const data = (await login.mutateAsync({ loginId, password })) as {
        projectIds?: string[];
      } | null;
      const next = searchParams.get('next');
      if (next && next.startsWith('/') && next !== '/projects' && next !== '/projects/') {
        router.replace(next);
      } else {
        const projectId = data?.projectIds?.[0] ?? DEFAULT_PROJECT_ID;
        router.replace(`/projects/${projectId}`);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center bg-canvas px-4 py-6">
      <section className="w-full max-w-md rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
          <Logo className="h-8 w-8" />
          <div>
            <h1 className="text-base font-semibold tracking-tight text-ink">ProjectPulse</h1>
            <p className="text-micro text-ink-secondary">ERP sign in</p>
          </div>
          </div>
          <ThemeToggle className="h-9 w-9 shrink-0" />
        </div>

        <form className="flex flex-col gap-3" onSubmit={onSubmit}>
          <label className="block space-y-1.5">
            <span className="text-micro font-medium text-ink-muted">ERP login ID</span>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <Input
                value={loginId}
                onChange={(event) => setLoginId(event.target.value)}
                autoComplete="username"
                inputMode="email"
                required
                placeholder="username / login id"
                className="h-12 pl-10 text-base md:h-11 md:text-sm"
              />
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-micro font-medium text-ink-muted">Password</span>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="h-12 pl-10 pr-12 text-base md:h-11 md:text-sm"
              />
              <button
                type="button"
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-subtle hover:text-ink"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          {error ? (
            <p
              role="alert"
              className="rounded-md border border-error-100 bg-error-50 px-3 py-2 text-sm text-error-700"
            >
              {error}
            </p>
          ) : null}

          <Button type="submit" className="h-12 w-full text-base md:h-11 md:text-sm" disabled={login.isPending}>
            {login.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {login.isPending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-canvas text-ink-secondary">
          Loading sign-in…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
