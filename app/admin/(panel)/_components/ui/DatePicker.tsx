'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { istToday } from '@/app/admin/(panel)/_data/range';
import { FOCUS, INPUT } from './styles';
import { POPOVER, focusIfFirstInvalid, usePopover } from './popover';
import { MONTHS, addDays, addMonths, clampISO, formatDisplay, formatLong, monthGrid, parseISO, toISO, weekEnd, weekStart } from './date';

type Props = {
  /** YYYY-MM-DD, or '' for none. Controlled when set, otherwise uncontrolled from defaultValue. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  /** Inclusive YYYY-MM-DD bounds. */
  min?: string;
  max?: string;
  /** Adds a Clear button (for optional dates). */
  clearable?: boolean;
  placeholder?: string;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

const DEFAULT = `${INPUT} min-h-[44px] tabular-nums aria-invalid:border-error aria-invalid:bg-error-bg disabled:opacity-70`;
const NAV = `grid size-9 place-items-center rounded-chip text-ink transition-colors hover:bg-mist disabled:opacity-30 disabled:hover:bg-transparent ${FOCUS}`;
const TXT = `min-h-9 rounded-chip px-3 text-sm font-semibold text-blue transition-colors hover:bg-mist hover:text-blue-deep disabled:opacity-40 disabled:hover:bg-transparent ${FOCUS}`;
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const Chevron = ({ d }: { d: string }) => (
  <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function DatePicker({ value, defaultValue, onChange, name, id, disabled, required, min, max, clearable, placeholder = 'Select date', className, ...aria }: Props) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue ?? '');
  // Follow a changed defaultValue (GET filter forms after soft navigation or back).
  const [prevDefault, setPrevDefault] = useState(defaultValue);
  if (prevDefault !== defaultValue) {
    setPrevDefault(defaultValue);
    setInner(defaultValue ?? '');
  }
  const cur = controlled ? value : inner;
  const today = istToday();
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(today);
  const [invalid, setInvalid] = useState(false);
  const trig = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const uid = useId();
  useEffect(() => setInvalid(false), [cur]);
  const close = useCallback(() => setOpen(false), []);
  usePopover(open, trig, pop, close, false);

  const out = (d: string) => (!!min && d < min) || (!!max && d > max);
  const go = (d: string, keepFocus = true) => {
    moved.current = keepFocus;
    setFocus(clampISO(d, min, max));
  };

  const show = () => {
    setFocus(clampISO(parseISO(cur) ? cur : today, min, max));
    moved.current = true;
    setOpen(true);
  };
  const pick = (d: string) => {
    if (out(d)) return;
    if (!controlled) setInner(d);
    if (d !== cur) {
      setInvalid(false);
      onChange?.(d);
    }
    setOpen(false);
    trig.current?.focus();
  };
  const clear = () => {
    if (!controlled) setInner('');
    if (cur) onChange?.('');
    setOpen(false);
    trig.current?.focus();
  };

  // Move DOM focus to the roving day after open or a keyboard move.
  useEffect(() => {
    if (open && moved.current) {
      moved.current = false;
      pop.current?.querySelector<HTMLElement>('[data-day][tabindex="0"]')?.focus();
    }
  }, [open, focus]);

  // Step a month. If the arrow just clicked is about to disable, move focus into the grid so it is not lost.
  const month = (n: number) => {
    const next = clampISO(addMonths(focus, n), min, max);
    const [ny, nm] = parseISO(next)!;
    const first = toISO(ny, nm, 1);
    const stillEnabled = n < 0 ? !min || addDays(first, -1) >= min : !max || addMonths(first, 1) <= max;
    go(next, !stillEnabled);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    if (k === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      trig.current?.focus();
    } else if (k === 'Tab') {
      // Trap focus inside the calendar until it closes.
      const els = [...e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled):not([tabindex="-1"])')];
      const first = els[0];
      const lastEl = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    } else if ((e.target as HTMLElement).dataset.day) {
      const step: Record<string, string> = {
        ArrowLeft: addDays(focus, -1),
        ArrowRight: addDays(focus, 1),
        ArrowUp: addDays(focus, -7),
        ArrowDown: addDays(focus, 7),
        PageUp: addMonths(focus, e.shiftKey ? -12 : -1),
        PageDown: addMonths(focus, e.shiftKey ? 12 : 1),
        Home: weekStart(focus),
        End: weekEnd(focus),
      };
      if (step[k]) { e.preventDefault(); go(step[k]); }
    }
  };

  const [fy, fm] = parseISO(focus)!;
  const grid = monthGrid(focus);
  const first = toISO(fy, fm, 1);
  // Month arrows stop once the neighbouring month lies wholly outside min/max.
  const canPrev = !min || addDays(first, -1) >= min;
  const canNext = !max || addMonths(first, 1) <= max;
  const text = formatDisplay(cur);

  return (
    <>
      {(name || required) && (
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
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${uid}-cal` : undefined}
        aria-label={aria['aria-label'] ? `${aria['aria-label']}${text ? `: ${text}` : ''}` : undefined}
        aria-labelledby={aria['aria-labelledby']}
        // With a <label htmlFor> the name is only the label, so describe the button by its value.
        aria-describedby={[aria['aria-describedby'], !aria['aria-label'] && text ? `${uid}-val` : ''].filter(Boolean).join(' ') || undefined}
        aria-invalid={aria['aria-invalid'] || invalid || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) { e.preventDefault(); show(); }
        }}
        className={`flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed ${className ?? DEFAULT}`}
      >
        <span id={`${uid}-val`} className={`min-w-0 truncate ${text ? '' : 'text-muted'}`}>{text || placeholder}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0 text-body" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
          <path d="M3 8.5h14M7 2.5v3M13 2.5v3" />
        </svg>
      </button>
      {invalid && <span role="alert" className="sr-only">Choose a date</span>}
      {open && (
        <div
          ref={pop}
          id={`${uid}-cal`}
          role="dialog"
          aria-label="Choose date"
          popover="manual"
          onKeyDown={onKeyDown}
          className={`${POPOVER} w-[19rem] p-3`}
        >
          <div className="mb-2 flex items-center justify-between">
            <button type="button" aria-label="Previous month" disabled={!canPrev} onClick={() => month(-1)} className={NAV}>
              <Chevron d="m12 5-5 5 5 5" />
            </button>
            <p aria-live="polite" className="text-sm font-semibold text-ink">{MONTHS[fm - 1]} {fy}</p>
            <button type="button" aria-label="Next month" disabled={!canNext} onClick={() => month(1)} className={NAV}>
              <Chevron d="m8 5 5 5-5 5" />
            </button>
          </div>
          <table role="grid" aria-label={`${MONTHS[fm - 1]} ${fy}`} className="w-full table-fixed border-collapse">
            <thead>
              <tr>
                {WEEK.map((w) => (
                  <th key={w} scope="col" className="pb-1 text-center text-xs font-medium text-muted">{w}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[0, 1, 2, 3, 4, 5].map((r) => (
                <tr key={r}>
                  {grid.slice(r * 7, r * 7 + 7).map((d, c) => {
                    const sel = d === cur;
                    const inMonth = +d.slice(5, 7) === fm;
                    return (
                      <td key={c} className="p-0 text-center">
                        {/* Index keys keep the same buttons mounted across month changes, so focus is not dropped. */}
                        <button
                          type="button"
                          data-day={d}
                          tabIndex={d === focus ? 0 : -1}
                          disabled={out(d)}
                          aria-label={formatLong(d)}
                          aria-pressed={sel}
                          aria-current={d === today ? 'date' : undefined}
                          onClick={() => pick(d)}
                          className={`mx-auto grid size-10 place-items-center rounded-chip text-sm tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${FOCUS} ${
                            sel ? 'bg-blue font-semibold text-white' : `hover:bg-mist ${inMonth ? 'text-ink' : 'text-muted'} ${d === today ? 'font-semibold ring-1 ring-inset ring-blue' : ''}`
                          }`}
                        >
                          {+d.slice(8, 10)}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
            <button type="button" onClick={() => pick(today)} disabled={out(today)} className={TXT}>Today</button>
            {clearable && !required && <button type="button" onClick={clear} disabled={!cur} className={TXT}>Clear</button>}
          </div>
        </div>
      )}
    </>
  );
}
