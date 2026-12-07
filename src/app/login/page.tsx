'use client';

import { FormEvent, Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Building2, Eye, EyeOff, Loader2, Lock, UserRound } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin } from '@/hooks/useAuth';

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
      await login.mutateAsync({ loginId, password });
      const next = searchParams.get('next');
      router.replace(next && next.startsWith('/') ? next : '/projects');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  }

  return (
    <div className="relative min-h-dvh bg-canvas">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden lg:block"
        style={{
          background:
            'radial-gradient(circle at 15% 20%, color-mix(in srgb, var(--primary-400) 28%, transparent), transparent 42%), radial-gradient(circle at 85% 10%, color-mix(in srgb, var(--primary-600) 18%, transparent), transparent 36%), linear-gradient(180deg, var(--bg-canvas), color-mix(in srgb, var(--primary-50) 55%, var(--bg-canvas)))',
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-5xl flex-col lg:items-center lg:justify-center lg:px-phi-4 lg:py-phi-4">
        <div className="grid w-full flex-1 overflow-hidden bg-surface lg:min-h-0 lg:flex-none lg:grid-cols-[1.1fr_0.9fr] lg:rounded-card lg:border lg:border-line lg:shadow-lift">
          <section className="flex flex-col justify-between bg-brand-600 px-4 pb-4 pt-[max(0.75rem,env(safe-area-inset-top))] text-white sm:px-phi-4 lg:p-phi-4">
            <div className="flex items-center gap-2">
              <Logo className="h-8 w-8 bg-white text-brand-600 sm:h-9 sm:w-9" />
              <span className="text-base font-semibold tracking-tight sm:text-lg">ProjectPulse</span>
            </div>
            <div className="mt-3 space-y-1 lg:mt-0 lg:space-y-phi-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70 sm:text-micro">
                Customer workspace
              </p>
              <h1 className="max-w-md text-lg font-bold leading-snug tracking-tight sm:text-3xl lg:text-4xl">
                Sign in to view your company projects
              </h1>
              <p className="hidden max-w-md text-sm leading-relaxed text-white/85 sm:block">
                Use your Buildesk ERP login ID and password. You will only see projects for your
                company.
              </p>
            </div>
            <div className="mt-phi-3 hidden items-center gap-phi-2 text-sm text-white/80 lg:mt-0 lg:flex">
              <Building2 className="h-4 w-4" aria-hidden />
              Powered by Buildesk ERP
            </div>
          </section>

          <section className="flex flex-1 flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-phi-4 sm:pt-phi-4 lg:p-phi-4">
            <h2 className="text-lg font-bold tracking-tight text-ink sm:text-2xl">ERP sign in</h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Same credentials as Buildesk ERP.
            </p>

            <form className="mt-4 flex flex-col gap-3" onSubmit={onSubmit}>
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

              <div className="space-y-2 pt-1">
                <Button type="submit" className="h-12 w-full text-base md:h-11 md:text-sm" disabled={login.isPending}>
                  {login.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {login.isPending ? 'Signing in…' : 'Sign in'}
                </Button>
                <p className="flex items-center justify-center gap-1.5 text-micro text-ink-muted lg:hidden">
                  <Building2 className="h-3.5 w-3.5" aria-hidden />
                  Powered by Buildesk ERP
                </p>
              </div>
            </form>
          </section>
        </div>
      </div>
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
