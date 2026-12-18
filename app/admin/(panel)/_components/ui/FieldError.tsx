/** Field error: octagon icon plus words, so it never relies on colour alone. */
export default function FieldError({ id, text, className = 'mt-1.5' }: { id?: string; text?: string; className?: string }) {
  if (!text) return null;
  return (
    <p id={id} role="alert" className={`flex items-start gap-2 text-sm font-semibold text-error ${className}`}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 flex-none">
        <path d="M8.3 2.5h7.4l5.8 5.8v7.4l-5.8 5.8H8.3l-5.8-5.8V8.3z" />
        <path d="M12 7.5v5.5M12 16.5h.01" />
      </svg>
      <span>{text}</span>
    </p>
  );
}

/** `err(k)` renders the error under a field and `a11y(k)` spreads aria-invalid/describedby onto its input; ids are `${prefix}-${k}-e`. */
export function fieldErrors<K extends string>(prefix: string, errors: Partial<Record<K, string>>) {
  return {
    err: (k: K) => <FieldError id={`${prefix}-${k}-e`} text={errors[k]} />,
    a11y: (k: K) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `${prefix}-${k}-e` : undefined }),
  };
}

/** Required-field marker after a label's text, like the public form's. Inputs keep native `required` or aria-required, so screen readers announce it. */
export function Req() {
  return <span aria-hidden="true" className="ml-0.5 text-error">*</span>;
}

/** One-line hint at the top of a form that has required fields. */
export function RequiredNote() {
  return <p className="text-sm text-body">Fields marked <Req /><span className="sr-only">with an asterisk</span> are required.</p>;
}

/** Focuses the first field marked invalid; call it right after setting errors (waits one frame for the re-render). */
export function focusFirstInvalid(root: ParentNode = document) {
  requestAnimationFrame(() => root.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}
