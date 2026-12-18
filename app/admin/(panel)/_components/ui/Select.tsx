'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { INPUT } from './styles';
import { POPOVER, focusIfFirstInvalid, usePopover } from './popover';

export type Option = { value: string; label: string };

type Props = {
  options: Option[];
  /** Controlled when set, otherwise uncontrolled from defaultValue. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Renders a hidden input so GET forms and FormData still carry the value. */
  name?: string;
  /** Goes on the trigger button, so <label htmlFor> works. */
  id?: string;
  disabled?: boolean;
  required?: boolean;
  /** Shown while the value matches no option. */
  placeholder?: string;
  /** Replaces the trigger's look (callers pass the full style, as they did for native selects). */
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

const DEFAULT = `${INPUT} min-h-[44px] aria-invalid:border-error aria-invalid:bg-error-bg disabled:opacity-70`;

export default function Select({ options, value, defaultValue, onChange, name, id, disabled, required, placeholder, className, ...aria }: Props) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue ?? '');
  // Follow a changed defaultValue (GET filter forms after soft navigation or back).
  const [prevDefault, setPrevDefault] = useState(defaultValue);
  if (prevDefault !== defaultValue) {
    setPrevDefault(defaultValue);
    setInner(defaultValue ?? '');
  }
  const cur = controlled ? value : inner;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [invalid, setInvalid] = useState(false);
  const trig = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLUListElement>(null);
  const typed = useRef({ s: '', t: 0 });
  const uid = useId();
  useEffect(() => setInvalid(false), [cur]);
  const selIdx = options.findIndex((o) => o.value === cur);
  const close = useCallback(() => setOpen(false), []);
  usePopover(open, trig, pop, close, true);

  useEffect(() => {
    if (open) pop.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const show = (i = Math.max(selIdx, 0)) => {
    setActive(i);
    setOpen(true);
  };
  const pick = (i: number) => {
    const v = options[i].value;
    if (!controlled) setInner(v);
    if (v !== cur) {
      setInvalid(false);
      onChange?.(v);
    }
    setOpen(false);
  };
  const last = options.length - 1;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !options.length) return;
    const k = e.key;
    const buf = typed.current;
    if (k.length === 1 && (k !== ' ' || buf.s)) {
      e.preventDefault();
      window.clearTimeout(buf.t);
      buf.s += k.toLowerCase();
      buf.t = window.setTimeout(() => (buf.s = ''), 600);
      const from = open ? active : selIdx;
      // A repeated single letter cycles; a longer prefix stays on the current match.
      const start = buf.s.length === 1 ? from + 1 : Math.max(from, 0);
      for (let n = 0; n < options.length; n++) {
        const i = (start + n) % options.length;
        if (options[i].label.toLowerCase().startsWith(buf.s)) {
          if (open) setActive(i);
          else show(i);
          break;
        }
      }
      return;
    }
    if (!open) {
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); show(); }
      else if (k === 'Home') { e.preventDefault(); show(0); }
      else if (k === 'End') { e.preventDefault(); show(last); }
      return;
    }
    if (k === 'ArrowDown') { e.preventDefault(); setActive(Math.min(active + 1, last)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
    else if (k === 'Home') { e.preventDefault(); setActive(0); }
    else if (k === 'End') { e.preventDefault(); setActive(last); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(active); }
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (k === 'Tab') setOpen(false);
  };

  const label = selIdx >= 0 ? options[selIdx].label : placeholder ?? '';
  return (
    <>
      {(name || required) && (
        // Text input (not hidden) so `required` takes part in native validation; invisible and out of the tab order.
        <input
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          value={cur}
          onChange={() => {}}
          required={required}
          disabled={disabled}
          autoComplete="off"
          className="pointer-events-none absolute size-px opacity-0"
          onInvalid={(e) => { setInvalid(true); focusIfFirstInvalid(e, trig); }}
        />
      )}
      <button
        ref={trig}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-list` : undefined}
        aria-activedescendant={open ? `${uid}-o${active}` : undefined}
        aria-label={aria['aria-label']}
        aria-labelledby={aria['aria-labelledby']}
        aria-describedby={aria['aria-describedby']}
        aria-invalid={aria['aria-invalid'] || invalid || undefined}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        className={`flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed ${className ?? DEFAULT}`}
      >
        <span className={`min-w-0 truncate ${selIdx < 0 ? 'text-muted' : ''}`}>{label || ' '}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className={`size-4 shrink-0 text-body transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 8 5 5 5-5" />
        </svg>
      </button>
      {invalid && <span role="alert" className="sr-only">Choose an option</span>}
      {open && (
        <ul
          ref={pop}
          id={`${uid}-list`}
          role="listbox"
          popover="manual"
          aria-label={aria['aria-label']}
          aria-labelledby={aria['aria-labelledby']}
          onMouseDown={(e) => e.preventDefault()}
          className={`${POPOVER} list-none`}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${uid}-o${i}`}
              role="option"
              aria-selected={i === selIdx}
              onMouseMove={() => active !== i && setActive(i)}
              onClick={() => pick(i)}
              className={`flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-chip px-3 py-1.5 text-sm text-ink ${i === active ? 'bg-mist' : ''} ${i === selIdx ? 'font-semibold' : ''}`}
            >
              <span className="min-w-0">{o.label}</span>
              {i === selIdx && (
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0 text-blue" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m4 10.5 4 4 8-9" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
