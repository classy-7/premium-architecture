import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { useId } from 'react';

const fieldBase =
  'w-full rounded-xl bg-surface-900/80 border border-white/10 px-3.5 py-2.5 text-sm text-ink-50 placeholder:text-ink-600 transition-colors focus:border-accent-400/60 focus:bg-surface-900';

export function Label({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-500">
      {children}
    </label>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-rose-400">{message}</p>;
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string };

export function Input({ label, error, className = '', ...rest }: InputProps) {
  const id = useId();
  return (
    <div>
      {label && <Label htmlFor={rest.id ?? id}>{label}</Label>}
      <input id={rest.id ?? id} className={`${fieldBase} ${error ? 'border-rose-500/60' : ''} ${className}`} {...rest} />
      <FieldError message={error} />
    </div>
  );
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string };

export function Textarea({ label, error, className = '', ...rest }: TextareaProps) {
  const id = useId();
  return (
    <div>
      {label && <Label htmlFor={rest.id ?? id}>{label}</Label>}
      <textarea id={rest.id ?? id} className={`${fieldBase} min-h-[120px] resize-y ${error ? 'border-rose-500/60' : ''} ${className}`} {...rest} />
      <FieldError message={error} />
    </div>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string };

export function Select({ label, error, className = '', children, ...rest }: SelectProps) {
  const id = useId();
  return (
    <div>
      {label && <Label htmlFor={rest.id ?? id}>{label}</Label>}
      <select id={rest.id ?? id} className={`${fieldBase} ${error ? 'border-rose-500/60' : ''} ${className}`} {...rest}>
        {children}
      </select>
      <FieldError message={error} />
    </div>
  );
}
