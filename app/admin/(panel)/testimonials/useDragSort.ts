'use client';

import { useOptimistic, useRef, useState, useTransition, type DragEvent } from 'react';

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Drag-and-drop reorder with an optimistic list that snaps back if the save fails.
 *  shortcut: native HTML5 drag has no touch support; phones and keyboards use the up/down buttons. */
export function useDragSort<T>(rows: T[], save: (row: T, to: number) => Promise<void>) {
  const [list, setList] = useOptimistic(rows);
  const [, start] = useTransition();
  const from = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  const dragProps = (i: number) => ({
    draggable: true,
    onDragStart: (e: DragEvent) => { from.current = i; e.dataTransfer.effectAllowed = 'move'; },
    onDragOver: (e: DragEvent) => { if (from.current === null) return; e.preventDefault(); if (over !== i) setOver(i); },
    onDragEnd: () => { from.current = null; setOver(null); },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      const f = from.current;
      from.current = null;
      setOver(null);
      if (f === null || f === i) return;
      start(async () => { setList(moveItem(list, f, i)); await save(list[f], i); });
    },
  });

  return { list, over, dragProps };
}
