import { useEffect, useLayoutEffect, type FormEvent, type RefObject } from 'react';

/** onInvalid for the hidden required input: focus the trigger only when this is the form's first invalid control, so an earlier native field keeps the focus. */
export function focusIfFirstInvalid(e: FormEvent<HTMLInputElement>, trigger: RefObject<HTMLElement | null>) {
  const first = e.currentTarget.form?.querySelector('input:invalid, select:invalid, textarea:invalid');
  if (!first || first === e.currentTarget) {
    e.preventDefault();
    trigger.current?.focus();
  }
}

export const POPOVER = 'm-0 inset-auto overflow-y-auto rounded-btn border border-line bg-white p-1 text-ink shadow-pop';

/**
 * Anchors a [popover="manual"] element under its trigger. The element lives in the browser's top layer,
 * so overflow-x-auto tables never clip it and it stays above modal dialogs. Flips upward when there is
 * more room above, follows scroll/resize, and closes on a press outside both elements.
 */
export function usePopover(open: boolean, trigger: RefObject<HTMLElement | null>, pop: RefObject<HTMLElement | null>, close: () => void, matchWidth: boolean) {
  useLayoutEffect(() => {
    const t = trigger.current;
    const p = pop.current;
    if (!open || !t || !p) return;
    if (p.showPopover) {
      try { p.showPopover(); } catch { /* already open */ }
    } else p.style.position = 'fixed'; // no Popover API: at least keep it positioned
    const place = () => {
      const r = t.getBoundingClientRect();
      const gap = 4;
      const edge = 8;
      p.style.minWidth = matchWidth ? `${r.width}px` : '';
      p.style.maxWidth = `${window.innerWidth - edge * 2}px`;
      // Only lists are capped (they scroll); the calendar should flip instead.
      const h = matchWidth ? Math.min(p.scrollHeight, 320) : p.scrollHeight;
      const below = window.innerHeight - r.bottom - gap - edge;
      const above = r.top - gap - edge;
      const flip = h > below && above > below;
      const room = Math.max(flip ? above : below, 120);
      const used = Math.min(h, room);
      p.style.maxHeight = `${room}px`;
      p.style.top = `${flip ? r.top - gap - used : r.bottom + gap}px`;
      p.style.left = `${Math.max(edge, Math.min(r.left, window.innerWidth - p.offsetWidth - edge))}px`;
    };
    place();
    // A scroll inside the popover (long list) must not re-place it.
    const onScroll = (e: Event) => {
      if (!p.contains(e.target as Node)) place();
    };
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', place);
    };
  }, [open, trigger, pop, matchWidth]);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!trigger.current?.contains(n) && !pop.current?.contains(n)) close();
    };
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  }, [open, trigger, pop, close]);
}
