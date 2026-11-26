'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, LABEL, LINK_BTN } from '@/app/admin/(panel)/_components/ui/styles';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import DataTable, { type Column } from '@/app/admin/(panel)/_components/ui/DataTable';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';

function Field({ label, error, children }: { label: string; error?: string; children: (p: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => ReactNode }) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? errId : undefined })}
      {error && <p id={errId} role="alert" className="mt-1.5 text-sm text-ink">Error: {error}</p>}
    </div>
  );
}

function NotConnected() {
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm text-body">
      <StatusTag tone="neutral">Not connected yet</StatusTag>
      Changes here are not saved.
    </p>
  );
}

function ScheduledTag() {
  return (
    <StatusTag tone="neutral">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.25" /><path d="M6 3.5V6l1.75 1" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" /></svg>
      Scheduled
    </StatusTag>
  );
}

const TOOLBAR = `${CARD} flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between`;
const LIST_CARD = `${CARD} p-5 sm:p-6`;

type EventItem = { id: string; title: string; date: string; where: string };

export function EventsSection() {
  const [events, setEvents] = useState<EventItem[]>([
    { id: 'ev-1', title: 'December Batch Orientation', date: '2026-12-01', where: '10:00 AM · Mavelikara Lab' },
    { id: 'ev-2', title: 'Free Chip-Level Lab Demo', date: '2026-12-06', where: '10:30 AM · Mavelikara Lab' },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [where, setWhere] = useState('10:30 AM · Mavelikara Lab');
  const [errors, setErrors] = useState<{ title?: string; date?: string; where?: string }>({});

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const next = {
      title: title.trim() ? undefined : 'Enter an event title.',
      date: date ? undefined : 'Choose a date.',
      where: where.trim() ? undefined : 'Enter a time and location.',
    };
    setErrors(next);
    if (next.title || next.date || next.where) return;
    setEvents((prev) => [{ id: crypto.randomUUID(), title, date, where }, ...prev]);
    setTitle('');
    setShowForm(false);
    sileo.success({ title: 'Event added' });
  }

  const addBtn = <button type="button" onClick={() => setShowForm(true)} className={BTN_PRIMARY}>New event</button>;
  const cols: Column<EventItem>[] = [
    { key: 'title', label: 'Event' },
    { key: 'status', label: 'Status', render: () => <ScheduledTag /> },
    { key: 'date', label: 'Date', render: (ev) => <span className="whitespace-nowrap tabular-nums">{ev.date}</span> },
    { key: 'where', label: 'Time and location', render: (ev) => <span className="tabular-nums">{ev.where}</span> },
    {
      key: 'actions', label: 'Actions', align: 'right',
      render: (ev) => <ConfirmDelete what="event" triggerClassName={LINK_BTN} name={ev.title} onConfirm={() => { setEvents((prev) => prev.filter((x) => x.id !== ev.id)); sileo.success({ title: 'Event deleted' }); }} />,
    },
  ];

  return (
    <section aria-labelledby="events-h" className="space-y-4">
      <NotConnected />
      <div className={TOOLBAR}>
        <h2 id="events-h" className="text-base font-semibold text-ink">Scheduled events</h2>
        {!showForm && addBtn}
      </div>
      {showForm && (
        <form onSubmit={handleAdd} noValidate className={`${CARD} grid grid-cols-1 items-start gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4`}>
          <Field label="Event title" error={errors.title}>{(a) => <input {...a} type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT} />}</Field>
          <Field label="Date" error={errors.date}>{(a) => <input {...a} type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${INPUT} tabular-nums`} />}</Field>
          <Field label="Time and location" error={errors.where}>{(a) => <input {...a} type="text" value={where} onChange={(e) => setWhere(e.target.value)} className={INPUT} />}</Field>
          <div className="flex gap-2 sm:pt-[1.75rem]">
            <button type="submit" className={BTN_PRIMARY}>Save event</button>
            <button type="button" onClick={() => { setShowForm(false); setErrors({}); }} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </form>
      )}
      {events.length === 0 ? (
        <EmptyState title="No events yet" hint="Schedule an orientation or lab demo for prospective students." action={showForm ? null : addBtn} />
      ) : (
        <div className={LIST_CARD}>
          <DataTable caption="Scheduled events" columns={cols} rows={events} rowKey={(ev) => ev.id} />
        </div>
      )}
    </section>
  );
}

type GalleryItem = { id: string; title: string; cat: string; url: string };

export function GallerySection() {
  const [items, setItems] = useState<GalleryItem[]>([
    { id: 'g-1', title: 'Main Repair Lab', cat: 'Lab', url: 'https://picsum.photos/seed/militia-gal-1/600/450' },
    { id: 'g-2', title: 'November Batch Practicals', cat: 'Students', url: 'https://picsum.photos/seed/militia-gal-2/600/450' },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [cat, setCat] = useState('Lab');
  const [url, setUrl] = useState('https://picsum.photos/seed/militia-gal-3/600/450');
  const [errors, setErrors] = useState<{ title?: string; url?: string }>({});

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const next = { title: title.trim() ? undefined : 'Enter a caption.', url: url.trim() ? undefined : 'Enter an image URL.' };
    setErrors(next);
    if (next.title || next.url) return;
    setItems((prev) => [{ id: crypto.randomUUID(), title, cat, url }, ...prev]);
    setTitle('');
    setShowForm(false);
    sileo.success({ title: 'Photo added to gallery' });
  }

  const addBtn = <button type="button" onClick={() => setShowForm(true)} className={BTN_PRIMARY}>Upload photos</button>;

  return (
    <section aria-labelledby="gallery-h" className="space-y-4">
      <NotConnected />
      <div className={TOOLBAR}>
        <h2 id="gallery-h" className="text-base font-semibold text-ink">Gallery photos</h2>
        {!showForm && addBtn}
      </div>
      {showForm && (
        <form onSubmit={handleAdd} noValidate className={`${CARD} grid grid-cols-1 items-start gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4`}>
          <Field label="Caption" error={errors.title}>{(a) => <input {...a} type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT} />}</Field>
          <Field label="Category">{(a) => <select {...a} value={cat} onChange={(e) => setCat(e.target.value)} className={INPUT}><option value="Lab">Lab</option><option value="Students">Students</option><option value="Workshop">Workshop</option><option value="Placement">Placement</option></select>}</Field>
          <Field label="Image URL" error={errors.url}>{(a) => <input {...a} type="text" value={url} onChange={(e) => setUrl(e.target.value)} className={INPUT} />}</Field>
          <div className="flex gap-2 sm:pt-[1.75rem]">
            <button type="submit" className={BTN_PRIMARY}>Save photo</button>
            <button type="button" onClick={() => { setShowForm(false); setErrors({}); }} className={BTN_SECONDARY}>Cancel</button>
          </div>
        </form>
      )}
      {items.length === 0 ? (
        <EmptyState title="No photos yet" hint="Add photos of the lab, batches and placements." action={showForm ? null : addBtn} />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className={`${CARD} flex flex-col overflow-hidden transition-[transform,border-color] duration-200 hover:border-blue motion-safe:hover:-translate-y-0.5`}>
              <div className="aspect-[4/3] w-full overflow-hidden bg-lab">
                <img src={item.url} alt={`${item.cat}: ${item.title}`} width={600} height={450} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 p-3">
                <div className="min-w-0 flex-1 basis-20">
                  <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
                  <p className="text-xs text-body">{item.cat}</p>
                </div>
                <ConfirmDelete what="photo" triggerClassName={LINK_BTN} name={item.title} onConfirm={() => { setItems((prev) => prev.filter((x) => x.id !== item.id)); sileo.success({ title: 'Photo deleted' }); }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
