import { useState, type FormEvent } from 'react';
import { MarketingNav } from '@/components/layout/MarketingNav';
import { Footer } from '@/components/layout/Footer';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, Reveal } from '@/components/ui/primitives';
import { api, ApiError } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { Mail, MessageSquare, Bug, Rocket } from 'lucide-react';

const SUBJECTS = ['General question', 'Sales & plans', 'Technical support', 'Bug report', 'Feedback'];

type Errors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;

export default function Contact() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: SUBJECTS[0], message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = (): boolean => {
    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address';
    if (form.subject.trim().length < 3) next.subject = 'Choose a subject';
    if (form.message.trim().length < 20) next.message = 'Message must be at least 20 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    try {
      await api('/contact', { method: 'POST', body: form });
      setSent(true);
      toast('success', 'Message received — the team will reply within one business day.');
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        const next: Errors = {};
        for (const d of err.details) next[d.path as keyof Errors] = d.message;
        setErrors(next);
      }
      toast('error', err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950">
      <MarketingNav />
      <main className="pt-16">
        <section className="section-pad grid gap-10 py-16 lg:grid-cols-2">
          <Reveal>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">Contact</p>
            <h1 className="font-display text-4xl font-semibold text-ink-50">
              Talk to the <span className="gradient-text">crew</span>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-400">
              Questions about plans, self-hosting or a stubborn incident? Every message lands in the Orbit
              team inbox and gets a reply within one business day.
            </p>
            <div className="mt-8 space-y-3">
              {[
                { icon: Rocket, title: 'Getting started', text: 'Free plan, no credit card, first signal in ~60 seconds.' },
                { icon: Bug, title: 'Something broken?', text: 'Choose “Bug report” and include what you expected vs. saw.' },
                { icon: Mail, title: 'Self-hosting', text: 'The full stack runs on your infra — we can help you size it.' },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
                    <Icon size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ink-100">{title}</p>
                    <p className="mt-0.5 text-sm text-ink-500">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <Card className="p-6 sm:p-8">
              {sent ? (
                <div className="flex flex-col items-center py-14 text-center">
                  <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                    <MessageSquare size={24} />
                  </span>
                  <h2 className="font-display text-xl font-semibold text-ink-50">Message sent</h2>
                  <p className="mt-2 max-w-sm text-sm text-ink-400">
                    Thanks, {form.name.split(' ')[0]}. We'll get back to you at {form.email} within one business day.
                  </p>
                  <Button
                    variant="secondary"
                    className="mt-6"
                    onClick={() => {
                      setSent(false);
                      setForm({ name: '', email: '', subject: SUBJECTS[0], message: '' });
                    }}
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="space-y-4">
                  <Input label="Your name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" required />
                  <Input label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" required />
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-500">Subject</span>
                    <select
                      value={form.subject}
                      onChange={set('subject')}
                      className="w-full rounded-xl border border-white/10 bg-surface-900/80 px-3.5 py-2.5 text-sm text-ink-50 focus:border-accent-400/60"
                    >
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    {errors.subject && <p className="mt-1.5 text-xs text-rose-400">{errors.subject}</p>}
                  </label>
                  <Textarea label="Message" value={form.message} onChange={set('message')} error={errors.message} required placeholder="Tell us what you need — the more context, the faster the answer." />
                  <Button type="submit" loading={sending} className="w-full">
                    Send message
                  </Button>
                  <p className="text-center text-xs text-ink-600">
                    By sending, you agree we'll store this message to respond to you.
                  </p>
                </form>
              )}
            </Card>
          </Reveal>
        </section>
      </main>
      <Footer />
    </div>
  );
}
