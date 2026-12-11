import { useState, type FormEvent } from 'react';
import { User, KeyRound, Moon, Sun } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { Card, Badge, Reveal } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { formatDate, initials } from '@/lib/format';

export default function Settings() {
  const { user, refresh } = useAuth();
  const { theme, toggle } = useTheme();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [savingPw, setSavingPw] = useState(false);

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setNameError('Name must be at least 2 characters');
      return;
    }
    setSavingName(true);
    setNameError(null);
    try {
      await api('/profile', { method: 'PATCH', body: { name: name.trim() } });
      await refresh();
      toast('success', 'Profile updated.');
    } catch (err) {
      toast('error', err instanceof ApiError ? err.message : 'Update failed');
    } finally {
      setSavingName(false);
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!current) nextErrors.current = 'Enter your current password';
    if (next.length < 10) nextErrors.next = 'At least 10 characters';
    else if (!/[a-z]/.test(next) || !/[A-Z]/.test(next) || !/[0-9]/.test(next))
      nextErrors.next = 'Needs upper + lower case and a number';
    if (next !== confirm) nextErrors.confirm = 'Passwords do not match';
    setPwErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSavingPw(true);
    try {
      await api('/auth/change-password', { method: 'POST', body: { currentPassword: current, newPassword: next } });
      setCurrent('');
      setNext('');
      setConfirm('');
      toast('success', 'Password changed. Use it on your next sign-in.');
    } catch (err) {
      if (err instanceof ApiError && err.details?.length) {
        const fe: Record<string, string> = {};
        for (const d of err.details) fe[d.path === 'newPassword' ? 'next' : d.path] = d.message;
        setPwErrors(fe);
      } else {
        toast('error', err instanceof ApiError ? err.message : 'Change failed');
      }
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-50">Settings</h1>
        <p className="mt-1 text-sm text-ink-500">Profile, security and appearance.</p>
      </div>

      <Reveal>
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-500 to-aurora-500 font-display text-lg font-semibold text-white">
              {initials(user?.name ?? '')}
            </span>
            <div>
              <p className="font-medium text-ink-50">{user?.name}</p>
              <p className="text-sm text-ink-500">{user?.email}</p>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {user?.role === 'ADMIN' && <Badge tone="accent">Admin</Badge>}
            </div>
          </div>
          <form onSubmit={saveName} noValidate className="space-y-4 border-t border-white/[0.06] pt-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-100">
              <User size={14} className="text-accent-400" /> Profile
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Display name" value={name} onChange={(e) => setName(e.target.value)} error={nameError ?? undefined} />
              <Input label="Email" value={user?.email ?? ''} disabled className="opacity-60" />
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-ink-600">Member since {user ? formatDate((user as { createdAt?: string }).createdAt ?? '') : ''}</p>
              <Button type="submit" loading={savingName} size="sm">
                Save profile
              </Button>
            </div>
          </form>
        </Card>
      </Reveal>

      <Reveal delay={0.05}>
        <Card className="p-6">
          <form onSubmit={savePassword} noValidate className="space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-100">
              <KeyRound size={14} className="text-accent-400" /> Password
            </h2>
            <Input label="Current password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} error={pwErrors.current} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} error={pwErrors.next} />
              <Input label="Confirm new password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={pwErrors.confirm} />
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={savingPw} size="sm" variant="secondary">
                Change password
              </Button>
            </div>
          </form>
        </Card>
      </Reveal>

      <Reveal delay={0.1}>
        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-100">
            {theme === 'dark' ? <Moon size={14} className="text-accent-400" /> : <Sun size={14} className="text-accent-400" />} Appearance
          </h2>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-ink-200">{theme === 'dark' ? 'Dark theme' : 'Light theme'}</p>
              <p className="text-xs text-ink-500">Applies across the whole app and is remembered on this device.</p>
            </div>
            <Button variant="secondary" size="sm" onClick={toggle}>
              Switch to {theme === 'dark' ? 'light' : 'dark'}
            </Button>
          </div>
        </Card>
      </Reveal>
    </div>
  );
}
