import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Logo } from '@/components/layout/MarketingNav';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ApiError } from '@/lib/api';
import { ArrowLeft, ShieldCheck, Activity, Zap } from 'lucide-react';

const DEMO = { email: 'demo@orbit.dev', password: 'OrbitDemo2024!' };

export function AuthShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface-950 px-4 py-12">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-accent-600/15 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[500px] rounded-full bg-aurora-500/10 blur-[100px]" />
      </div>
      <div className="relative w-full max-w-md">
        <Link to="/" className="mb-8 flex justify-center" aria-label="Orbit home">
          <Logo size="lg" />
        </Link>
        <div className="glass rounded-2xl p-7 sm:p-8">
          <h1 className="font-display text-2xl font-semibold text-ink-50">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <Link to="/" className="mt-6 flex items-center justify-center gap-1.5 text-sm text-ink-500 transition-colors hover:text-ink-200">
          <ArrowLeft size={14} /> Back to orbit.dev
        </Link>
      </div>
    </div>
  );
}

export function AuthError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300">
      {message}
    </div>
  );
}

export function useAuthForm() {
  const { login, register, user, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const from = (location.state as { from?: string } | null)?.from ?? '/app';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isRegister = !!params.get('register') || window.location.pathname === '/register';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const next: Record<string, string> = {};
    if (isRegister && name.trim().length < 2) next.name = 'Enter your name (2+ characters)';
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Enter a valid email address';
    if (isRegister) {
      if (password.length < 10) next.password = 'At least 10 characters';
      else if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password))
        next.password = 'Needs upper + lower case and a number';
      if (password !== confirm) next.confirm = 'Passwords do not match';
    } else if (!password) {
      next.password = 'Password is required';
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password);
        toast('success', `Welcome aboard, ${name.trim().split(' ')[0]}! Your first project is ready.`);
      } else {
        await login(email.trim(), password);
        toast('success', 'Welcome back.');
      }
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.details?.length) {
          const fieldErrors: Record<string, string> = {};
          for (const d of err.details) fieldErrors[d.path] = d.message;
          setErrors(fieldErrors);
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = () => {
    setEmail(DEMO.email);
    setPassword(DEMO.password);
    setFormError(null);
    setErrors({});
  };

  return {
    user, loading, isRegister, busy, errors, formError,
    email, setEmail, password, setPassword, name, setName, confirm, setConfirm,
    submit, fillDemo, params,
  };
}

export function AuthHighlights() {
  return (
    <div className="mt-6 space-y-2.5 border-t border-white/[0.06] pt-5">
      {[
        { icon: ShieldCheck, text: 'Encrypted sessions, bcrypt-hashed passwords' },
        { icon: Activity, text: 'Real monitors and live charts from minute one' },
        { icon: Zap, text: 'Free plan — upgrade only when you outgrow it' },
      ].map(({ icon: Icon, text }) => (
        <p key={text} className="flex items-center gap-2.5 text-xs text-ink-500">
          <Icon size={13} className="shrink-0 text-aurora-400" />
          {text}
        </p>
      ))}
    </div>
  );
}

export function AuthRedirect({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/app" replace />;
  return <>{children}</>;
}
