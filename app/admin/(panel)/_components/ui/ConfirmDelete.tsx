'use client';

import { useId, useRef, useState } from 'react';
import { sileo } from 'sileo';
import FieldError from '@/app/admin/(panel)/_components/ui/FieldError';
import { BTN_DANGER, BTN_SECONDARY } from '@/app/admin/(panel)/_components/ui/styles';

/**
 * Delete button + confirm popup. Native <dialog> gives the focus trap, Esc to close,
 * inert page behind it and focus return to the trigger for free.
 */
export default function ConfirmDelete({
  name,
  what = 'item',
  note = "This can't be undone.",
  onConfirm,
  disabled,
  triggerClassName = BTN_SECONDARY,
}: {
  name: string;
  what?: string;
  note?: string;
  onConfirm: () => void | Promise<void>;
  disabled?: boolean;
  triggerClassName?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const id = useId();

  const close = () => { if (!busy) ref.current?.close(); };
  // A rejected action keeps the dialog open so the error is seen and the delete can be retried.
  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      ref.current?.close();
    } catch {
      const msg = "Couldn't delete this. Check your connection and try again.";
      setError(msg);
      sileo.error({ title: msg });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => { setError(''); ref.current?.showModal(); }} disabled={disabled} aria-label={`Delete ${name}`} className={`${triggerClassName} disabled:opacity-50`}>
        Delete
      </button>
      <dialog
        ref={ref}
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
        onCancel={(e) => { if (busy) e.preventDefault(); }}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-card border border-line bg-white p-0 text-ink backdrop:bg-navy/40 open:motion-safe:animate-rise"
      >
        <div className="p-6">
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-btn bg-error-bg text-error">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
            </svg>
          </span>
          <h2 id={`${id}-t`} className="mt-4 text-lg font-semibold text-ink">Delete this {what}?</h2>
          <p id={`${id}-d`} className="mt-2 text-sm text-body">
            <span className="break-words font-semibold text-ink">{name}</span> will be deleted. {note}
          </p>
          <FieldError id={`${id}-e`} text={error} className="mt-3" />
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {/* Cancel gets focus first: the safe choice for a destructive prompt. */}
            <button type="button" autoFocus onClick={close} disabled={busy} className={BTN_SECONDARY}>Cancel</button>
            <button type="button" onClick={confirm} disabled={busy} className={BTN_DANGER}>{busy ? 'Deleting…' : 'Delete'}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
