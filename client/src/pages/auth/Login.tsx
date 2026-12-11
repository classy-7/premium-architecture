import { AuthShell, AuthError, AuthHighlights, AuthRedirect, useAuthForm } from './AuthShared';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function Login() {
  const form = useAuthForm();

  return (
    <AuthRedirect>
      <AuthShell title="Welcome back" subtitle="Sign in to your Orbit mission dashboard.">
        <AuthError message={form.formError} />
        <form onSubmit={form.submit} noValidate className="space-y-4">
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => form.setEmail(e.target.value)}
            error={form.errors.email}
            required
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => form.setPassword(e.target.value)}
            error={form.errors.password}
            required
          />
          <Button type="submit" loading={form.busy} className="w-full">
            Sign in
          </Button>
        </form>

        <button
          onClick={form.fillDemo}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-accent-400/30 bg-accent-500/5 px-3 py-2.5 text-xs text-accent-300 transition-colors hover:bg-accent-500/10"
        >
          <Sparkles size={13} /> Fill demo account (demo@orbit.dev)
        </button>

        <p className="mt-5 text-center text-sm text-ink-500">
          New to Orbit?{' '}
          <Link to="/register" className="font-medium text-accent-400 hover:text-accent-300">
            Create a free account
          </Link>
        </p>
        <AuthHighlights />
      </AuthShell>
    </AuthRedirect>
  );
}
