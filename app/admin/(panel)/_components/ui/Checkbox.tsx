import type { ReactNode } from 'react';

/** Styled checkbox over a real (visually hidden) input, so keyboard, forms and screen readers behave natively. */
export default function Checkbox({ checked, onChange, disabled, label, name, value, className = '' }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; label: ReactNode; name?: string; value?: string; className?: string }) {
  return (
    <label className={`inline-flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm text-ink has-disabled:cursor-not-allowed has-disabled:opacity-60 ${className}`}>
      <input type="checkbox" name={name} value={value} checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="grid size-5 shrink-0 place-items-center rounded-chip border border-line bg-white text-white transition-colors peer-checked:border-blue peer-checked:bg-blue peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue motion-reduce:transition-none [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
      >
        <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="m4.5 10.5 3.5 3.5 7.5-8.5" />
        </svg>
      </span>
      {label}
    </label>
  );
}
