'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, LABEL, LINK_BTN } from '@/app/admin/(panel)/_components/ui/styles';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import DataTable, { type Column } from '@/app/admin/(panel)/_components/ui/DataTable';

type BlogPost = {
  title: string;
  slug: string;
  category: 'Careers' | 'Courses' | 'Repair guides';
  author: string;
  words: number;
  date: string;
  content: string;
  status: 'Published' | 'Draft' | 'Scheduled';
  cover?: string;
};

const INITIAL_POSTS: BlogPost[] = [
  { title: 'Career in Mobile Repair 2026', slug: 'career-in-mobile-repair-2026', category: 'Careers', author: 'Militia Team', words: 780, date: 'Nov 22, 2026', status: 'Published', content: '## Why mobile repair?\nDemand for skilled chip-level technicians continues to grow...' },
  { title: 'Diploma vs Chip-Level Course', slug: 'diploma-vs-chip-level-course', category: 'Courses', author: 'Abhishek Santhosh', words: 620, date: 'Nov 18, 2026', status: 'Published', content: '## Choosing your track\nCompare hands-on lab hours and placement support...' },
  { title: 'Diagnosing iPhone No-Power Issues', slug: 'diagnosing-iphone-no-power', category: 'Repair guides', author: 'Militia Lab', words: 940, date: 'Nov 12, 2026', status: 'Published', content: '## DC Power Supply Check\nStart by checking current draw before boot...' },
];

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

function PostStatus({ status }: { status: BlogPost['status'] }) {
  if (status === 'Published') return <StatusTag tone="accent">Published</StatusTag>;
  if (status === 'Draft') return <StatusTag tone="neutral">Draft</StatusTag>;
  return <ScheduledTag />;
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

/** Inline two-step delete: no confirm() dialog. */
function RowDelete({ name, onDelete }: { name: string; onDelete: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return <button type="button" onClick={() => setAsking(true)} aria-label={`Delete ${name}`} className={LINK_BTN}>Delete</button>;
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1" role="group" aria-label={`Confirm delete ${name}`}>
      <button type="button" onClick={onDelete} className={`${LINK_BTN} text-ink underline`}>Confirm delete</button>
      <button type="button" onClick={() => setAsking(false)} className={LINK_BTN}>Cancel</button>
    </span>
  );
}

export function BlogSection() {
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_POSTS);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [editing, setEditing] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<BlogPost['category']>('Careers');
  const [author, setAuthor] = useState('Militia Team');
  const [coverImage, setCoverImage] = useState('/assets/hero-lab.webp');
  const [coverPreview, setCoverPreview] = useState('https://picsum.photos/seed/militia-lab/1200/600');
  const [coverAlt, setCoverAlt] = useState('Technician repairing a smartphone motherboard');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [generatedMd, setGeneratedMd] = useState('');
  const [origSlug, setOrigSlug] = useState<string | null>(null);

  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const mins = Math.max(1, Math.ceil(words / 200));

  function openEditor(post?: BlogPost) {
    setPreviewMode(false);
    setGeneratedMd('');
    setTitleError('');
    if (post) {
      setTitle(post.title);
      setSlug(post.slug);
      setCategory(post.category);
      setAuthor(post.author);
      setContent(post.content);
      setOrigSlug(post.slug);
    } else {
      setTitle('');
      setSlug('');
      setCategory('Careers');
      setAuthor('Militia Team');
      setCoverImage('/assets/hero-lab.webp');
      setCoverPreview('https://picsum.photos/seed/militia-lab/1200/600');
      setCoverAlt('Technician repairing a smartphone motherboard');
      setDescription('');
      setContent('');
      setOrigSlug(null);
    }
    setEditing(true);
  }

  function handleSave() {
    if (!title.trim()) {
      setTitleError('Enter a post title.');
      return;
    }
    const finalSlug = slug.trim() || 'untitled-post';
    const saved: BlogPost = { title, slug: finalSlug, category, author, words, date: 'Just now', content, status: 'Published', cover: coverPreview };
    setPosts((prev) => (origSlug && prev.some((x) => x.slug === origSlug) ? prev.map((x) => (x.slug === origSlug ? saved : x)) : [saved, ...prev]));
    setOrigSlug(finalSlug);
    const md = `---\nslug: "${finalSlug}"\ntitle: "${title}"\nseoTitle: "${title} | Militia"\ndescription: "${description}"\ndate: "${new Date().toISOString()}"\nauthor: "${author}"\ncategory: "${category}"\ncoverImage: "${coverImage}"\ncoverAlt: "${coverAlt}"\n---\n\n${content}`;
    setGeneratedMd(md);
    sileo.success({ title: 'Post published', description: `Generated content/blog/${finalSlug}.md` });
  }

  if (!editing) {
    const filtered = posts.filter((p) => (filterCat === 'all' || p.category === filterCat) && p.title.toLowerCase().includes(search.toLowerCase()));
    const cols: Column<BlogPost>[] = [
      { key: 'title', label: 'Title', render: (p) => <>{p.title}<span className="block text-xs font-normal tabular-nums text-body">{p.author} · {Math.max(1, Math.ceil(p.words / 200))} min read</span></> },
      { key: 'status', label: 'Status', render: (p) => <PostStatus status={p.status} /> },
      { key: 'category', label: 'Category' },
      { key: 'date', label: 'Date', render: (p) => <span className="whitespace-nowrap tabular-nums">{p.date}</span> },
      {
        key: 'actions', label: 'Actions', align: 'right',
        render: (p) => (
          <span className="inline-flex items-center justify-end whitespace-nowrap">
            <button type="button" onClick={() => openEditor(p)} aria-label={`Edit ${p.title}`} className={LINK_BTN}>Edit</button>
            <RowDelete name={p.title} onDelete={() => { setPosts((prev) => prev.filter((x) => x.slug !== p.slug)); sileo.success({ title: 'Post deleted' }); }} />
          </span>
        ),
      },
    ];
    return (
      <section aria-labelledby="blog-h" className="space-y-4">
        <h2 id="blog-h" className="sr-only">Blog posts</h2>
        <NotConnected />
        <div className={TOOLBAR}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,16rem)_auto]">
            <div>
              <label htmlFor="blog-search" className="sr-only">Search posts</label>
              <input id="blog-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search posts" className={INPUT} />
            </div>
            <div>
              <label htmlFor="blog-cat" className="sr-only">Filter by category</label>
              <select id="blog-cat" value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className={INPUT}>
                <option value="all">All categories</option>
                <option value="Careers">Careers</option>
                <option value="Courses">Courses</option>
                <option value="Repair guides">Repair guides</option>
              </select>
            </div>
          </div>
          <button type="button" onClick={() => openEditor()} className={`${BTN_PRIMARY} shrink-0`}>New post</button>
        </div>
        {filtered.length === 0 ? (
          <EmptyState
            title={posts.length === 0 ? 'No posts yet' : 'No posts match'}
            hint={posts.length === 0 ? 'Write your first career article or repair guide.' : 'Try a different search or category.'}
            action={<button type="button" onClick={() => openEditor()} className={BTN_PRIMARY}>New post</button>}
          />
        ) : (
          <div className={LIST_CARD}>
            <DataTable caption="Blog posts" columns={cols} rows={filtered} rowKey={(p) => p.slug} />
          </div>
        )}
      </section>
    );
  }

  return (
    <section aria-labelledby="blog-edit-h" className="space-y-4">
      <h2 id="blog-edit-h" className="sr-only">Edit post</h2>
      <div className={`${CARD} sticky top-[var(--admin-header-h,0px)] z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5`}>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setEditing(false)} className={LINK_BTN}>Back to all posts</button>
          <span className="text-sm tabular-nums text-body">{words} words · {mins} min read</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setPreviewMode((v) => !v)} aria-pressed={previewMode} className={BTN_SECONDARY}>{previewMode ? 'Edit' : 'Preview'}</button>
          <button type="button" onClick={handleSave} className={BTN_PRIMARY}>Publish and export .md</button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <div className={`${CARD} p-5 sm:p-8 lg:col-span-2 lg:p-10`}>
          <div className="mx-auto max-w-[720px] space-y-5">
            <div className="relative aspect-[2/1] w-full overflow-hidden rounded-btn border border-line bg-lab">
              <img src={coverPreview} alt={coverAlt} className="h-full w-full object-cover" />
              <label className="absolute bottom-3 right-3 inline-flex min-h-[44px] cursor-pointer items-center rounded-btn border border-line bg-white px-3 text-sm font-semibold text-ink hover:border-blue has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue">
                Change cover
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setCoverPreview(URL.createObjectURL(f)); setCoverImage(`/assets/blog/${f.name}`); } }} />
              </label>
            </div>
            <Field label="Post title" error={titleError}>
              {(a) => <input {...a} type="text" value={title} onChange={(e) => { setTitle(e.target.value); setTitleError(''); setSlug(e.target.value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-')); }} placeholder="Post title" className={`${INPUT} text-2xl font-semibold`} />}
            </Field>
            {previewMode ? (
              <div className="prose prose-slate max-w-none whitespace-pre-wrap py-2 text-base leading-relaxed text-ink">{content || 'Nothing to preview yet.'}</div>
            ) : (
              <Field label="Content (Markdown)">
                {(a) => <textarea {...a} rows={14} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your repair guide or career article in Markdown" className={`${INPUT} resize-y leading-relaxed`} />}
              </Field>
            )}
          </div>
        </div>

        <div className={`${CARD} space-y-4 p-5`}>
          <h3 className="text-base font-semibold text-ink">Post settings</h3>
          <Field label="URL slug">{(a) => <input {...a} type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className={INPUT} />}</Field>
          <Field label="Category">{(a) => <select {...a} value={category} onChange={(e) => setCategory(e.target.value as BlogPost['category'])} className={INPUT}><option value="Careers">Careers</option><option value="Courses">Courses</option><option value="Repair guides">Repair guides</option></select>}</Field>
          <Field label="Author">{(a) => <input {...a} type="text" value={author} onChange={(e) => setAuthor(e.target.value)} className={INPUT} />}</Field>
          <Field label="Cover alt text">{(a) => <input {...a} type="text" value={coverAlt} onChange={(e) => setCoverAlt(e.target.value)} className={INPUT} />}</Field>
          <Field label="Meta description">{(a) => <textarea {...a} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT} />}</Field>
          {generatedMd && (
            <div className="space-y-2 border-t border-line pt-3">
              <div className="flex items-center justify-between gap-2"><span className="break-all text-sm font-semibold text-ink">content/blog/{slug || 'post'}.md</span><button type="button" onClick={() => { navigator.clipboard?.writeText(generatedMd); sileo.success({ title: 'Copied Markdown' }); }} className={LINK_BTN}>Copy</button></div>
              <pre className="max-h-48 overflow-x-auto rounded-btn bg-navy p-3 text-xs text-white">{generatedMd}</pre>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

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
      render: (ev) => <RowDelete name={ev.title} onDelete={() => { setEvents((prev) => prev.filter((x) => x.id !== ev.id)); sileo.success({ title: 'Event deleted' }); }} />,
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
                <RowDelete name={item.title} onDelete={() => { setItems((prev) => prev.filter((x) => x.id !== item.id)); sileo.success({ title: 'Photo deleted' }); }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
