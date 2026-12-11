import { AuthShell, AuthError, AuthHighlights, AuthRedirect, useAuthForm } from './AuthShared';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Link } from 'react-router-dom';
import { planById } from '@/lib/plans';

export default function Register() {
  const form = useAuthForm();
  const plan = form.params.get('plan');

  return (
    <AuthRedirect>
      <AuthShell
        title="Create your account"
        subtitle={
          plan
            ? `You picked the ${planById(plan).name} plan — ${planById(plan).priceMonthly === 0 ? 'free' : `$${planById(plan).priceMonthly}/mo`}. You can change it any time.`
            : 'Free plan, no credit card. Your first project is created with your account.'
        }
      >
        <AuthError message={form.formError} />
        <form onSubmit={form.submit} noValidate className="space-y-4">
          <Input
            label="Full name"
            autoComplete="name"
            value={form.name}
            onChange={(e) => form.setName(e.target.value)}
            error={form.errors.name}
            required
          />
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
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => form.setPassword(e.target.value)}
            error={form.errors.password}
            required
            placeholder="10+ chars, upper & lower case, number"
          />
          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={(e) => form.setConfirm(e.target.value)}
            error={form.errors.confirm}
            required
          />
          <Button type="submit" loading={form.busy} className="w-full">
            Create account
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-ink-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent-400 hover:text-accent-300">
            Sign in
          </Link>
        </p>
        <AuthHighlights />
      </AuthShell>
    </AuthRedirect>
  );
}
