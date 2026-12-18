'use client';

import { useEffect, useId, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { sileo } from 'sileo';
import FieldError from '@/app/admin/(panel)/_components/ui/FieldError';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, LABEL, LINK_BTN } from '@/app/admin/(panel)/_components/ui/styles';
import { CATEGORIES } from '@/app/admin/(panel)/_data/constants';
import { createPost, updatePost } from '@/app/admin/(panel)/blog/actions';
import { slugify } from '@/app/admin/(panel)/blog/slug';
import { istDate } from '@/app/admin/(panel)/_data/range';

const RichEditor = dynamic(() => import('@/app/admin/(panel)/blog/_components/RichEditor'), {
  ssr: false,
  loading: () => <div className="h-[28rem] animate-pulse rounded-btn border border-line bg-lab motion-reduce:animate-none" aria-hidden="true" />,
});

export type PostRow = {
  slug: string;
  title: string;
  seo_title: string | null;
  description: string | null;
  date: string;
  author: string | null;
  category: string;
  cover_image: string | null;
  cover_alt: string | null;
  content: string;
  status: 'draft' | 'published';
};

const WORDS_PER_MIN = 200;
// Same address rule as the server (blog/actions.ts): https:// or a site path starting with a single slash.
const COVER_OK = (u: string) => !/\s/.test(u) && (/^https:\/\/[^/]+/i.test(u) || /^\/(?!\/)/.test(u));

// Empty editor output (blank lines, empty paragraphs) counts as no body.
const hasText = (c: string) => c.replace(/<[^>]*>|&nbsp;|\\/g, '').trim().length > 0;

const init = (p?: PostRow) => ({
  title: p?.title ?? '',
  slug: p?.slug ?? '',
  category: p?.category ?? CATEGORIES[0],
  author: p?.author ?? '',
  date: istDate(p?.date ?? new Date().toISOString()),
  status: p?.status ?? 'draft',
  description: p?.description ?? '',
  seo_title: p?.seo_title ?? '',
  cover_image: p?.cover_image ?? '',
  cover_alt: p?.cover_alt ?? '',
  content: p?.content ?? '',
});
type Values = ReturnType<typeof init>;

function CoverPreview({ url, alt }: { url: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <p className="mt-2 text-sm text-body">Couldn&apos;t load this image.</p>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} onError={() => setFailed(true)} className="mt-2 aspect-[2/1] w-full rounded-btn border border-line bg-lab object-cover" />;
}

export default function PostEditor({ post }: { post?: PostRow }) {
  const router = useRouter();
  const uid = useId();
  const [v, setV] = useState(init(post));
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [md, setMd] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  const [slugOpen, setSlugOpen] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [start] = useState(() => JSON.stringify(init(post)));
  const dirty = !saved && JSON.stringify(v) !== start;

  // Warn before a reload or tab close throws away unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  // Leaving by a link would drop unsaved edits, so ask first (the beforeunload guard only covers reloads and tab closes).
  const confirmLeave = (e: React.MouseEvent) => {
    if (dirty && !window.confirm('Discard your unsaved changes?')) e.preventDefault();
  };
  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV((p) => ({ ...p, [k]: val }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const cover = v.cover_image.trim();
    const local: Record<string, string> = {};
    if (!v.title.trim()) local.title = 'Enter a title.';
    else if (!(v.slug.trim() || slugify(v.title))) local.slug = 'Enter a slug.';
    if (cover && !COVER_OK(cover)) local.cover_image = 'Enter an image address starting with https://, or a site path starting with /.';
    if (cover && !v.cover_alt.trim()) local.cover_alt = 'Describe the cover image.';
    if (v.status === 'published' && !hasText(v.content)) local.content = 'Write the post before publishing, or save it as a draft.';
    if (Object.keys(local).length) {
      setErrs(local);
      setFormErr('');
      sileo.error({ title: 'Fix the highlighted fields.' });
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    setErrs({});
    setFormErr('');
    try {
      const res = post ? await updatePost(post.slug, v) : await createPost(v);
      if ('error' in res) {
        setErrs(res.fieldErrors ?? {});
        setFormErr(res.fieldErrors ? '' : res.error);
        sileo.error({ title: res.error });
        requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      } else {
        sileo.success({ title: post ? 'Post saved' : 'Post created' });
        setSaved(true);
        router.push('/admin/blog');
        return;
      }
    } catch {
      setFormErr('Could not save the post. Check your connection and try again.');
      sileo.error({ title: 'Could not save the post. Check your connection and try again.' });
    }
    setBusy(false);
  };

  // Strip Markdown syntax so the count matches what readers see.
  const words = v.content.replace(/!\[[^\]]*\]\([^)]*\)|[#>*_`~[\]()]+/g, ' ').split(/\s+/).filter(Boolean).length;
  const clip = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);
  const slugPart = v.slug || slugify(v.title) || '…';
  const readMin = Math.max(1, Math.round(words / WORDS_PER_MIN));
  const p = (k: keyof Values) => ({
    id: `${uid}-${k}`,
    'aria-invalid': !!errs[k] || undefined,
    'aria-describedby': errs[k] ? `${uid}-${k}-err` : undefined,
    className: `${INPUT} aria-invalid:border-error aria-invalid:bg-error-bg`,
  });
  const row = (k: keyof Values, text: React.ReactNode, el: React.ReactNode, cls = '', hint?: string) => (
    <div className={cls}>
      <label htmlFor={`${uid}-${k}`} className={LABEL}>
        {text}
      </label>
      {el}
      {hint && <p className="mt-1.5 text-sm tabular-nums text-body">{hint}</p>}
      <FieldError id={`${uid}-${k}-err`} text={errs[k]} />
    </div>
  );

  const box = `${CARD} space-y-4 p-4 sm:p-5`;
  const opt = (t: string) => (
    <>
      {t} <span className="font-normal text-body">(optional)</span>
    </>
  );

  return (
    <form onSubmit={save} noValidate className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/blog" onClick={confirmLeave} className={LINK_BTN}>
            ← All posts
          </Link>
          <h2 className="text-lg font-semibold text-ink">{post ? 'Edit post' : 'New post'}</h2>
        </div>
        {post?.status === 'published' && (
          <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" aria-label="View on site (opens in a new tab)" className={LINK_BTN}>
            View on site
          </a>
        )}
      </div>
      <p className="text-sm text-body">Fields are required unless marked optional.</p>
      {formErr && (
        <p role="alert" className="rounded-btn border border-error bg-error-bg p-3 text-sm font-semibold text-error">
          {formErr}
        </p>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className={`${box} space-y-5`}>
          <div>
            <label htmlFor={`${uid}-title`} className="sr-only">
              Title
            </label>
            <input
              {...p('title')}
              className="w-full rounded-btn border-0 bg-transparent px-0 py-1 text-3xl font-semibold text-ink placeholder:text-muted aria-invalid:text-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              placeholder="Post title"
              required
              value={v.title}
              maxLength={200}
              onChange={(e) => {
                const t = e.target.value;
                setV((o) => ({ ...o, title: t, slug: slugTouched ? o.slug : slugify(t) }));
              }}
            />
            <FieldError id={`${uid}-title-err`} text={errs.title} />
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-body">
              <span className="break-all tabular-nums">/blog/{slugPart}</span>
              <button type="button" onClick={() => setSlugOpen((o) => !o)} aria-expanded={slugOpen} aria-controls={`${uid}-slug-box`} className={LINK_BTN}>
                {slugOpen ? 'Done' : 'Edit'}
              </button>
            </p>
            <div id={`${uid}-slug-box`} hidden={!slugOpen && !errs.slug}>
              {row(
                'slug',
                'Slug',
                <input
                  {...p('slug')}
                  value={v.slug}
                  required
                  maxLength={120}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set('slug', e.target.value);
                  }}
                />,
              )}
            </div>
          </div>
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span id={`${uid}-body`} className="mr-auto text-sm font-medium text-ink">
                Body{v.status === 'draft' && <span className="font-normal text-body"> (optional for drafts)</span>}
              </span>
              <button type="button" onClick={() => {
                  setMd((m) => !m);
                  setEditorKey((k) => k + 1);
                }} aria-pressed={md} className={LINK_BTN}>
                {md ? 'Back to visual editor' : 'Edit as Markdown'}
              </button>
            </div>
            {md ? (
              <textarea
                aria-labelledby={`${uid}-body`}
                aria-invalid={!!errs.content || undefined}
                aria-describedby={errs.content ? `${uid}-content-err` : undefined}
                rows={24}
                value={v.content}
                onChange={(e) => set('content', e.target.value)}
                className={`${INPUT} resize-y font-mono text-sm leading-relaxed aria-invalid:border-error aria-invalid:bg-error-bg`}
              />
            ) : (
              <RichEditor
                key={editorKey}
                value={v.content}
                onChange={(c) => set('content', c)}
                invalid={!!errs.content}
                labelledBy={`${uid}-body`}
                describedBy={errs.content ? `${uid}-content-err` : undefined}
              />
            )}
            <FieldError id={`${uid}-content-err`} text={errs.content} />
          </div>
        </div>

        <div className="space-y-4">
          <section aria-labelledby={`${uid}-pub`} className={box}>
            <h3 id={`${uid}-pub`} className="text-sm font-semibold text-ink">
              Publishing
            </h3>
            {row(
              'status',
              'Status',
              <select {...p('status')} value={v.status} onChange={(e) => set('status', e.target.value as Values['status'])}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>,
            )}
            {row('date', 'Date', <input {...p('date')} type="date" value={v.date} onChange={(e) => set('date', e.target.value)} />)}
            {row(
              'category',
              'Category',
              <select {...p('category')} value={v.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>,
            )}
            {row('author', opt('Author'), <input {...p('author')} value={v.author} maxLength={80} placeholder="Militia" onChange={(e) => set('author', e.target.value)} />, '', 'Left blank, the post shows Militia.')}
          </section>
          <section aria-labelledby={`${uid}-cov`} className={box}>
            <h3 id={`${uid}-cov`} className="text-sm font-semibold text-ink">
              Cover image
            </h3>
            {row('cover_image', opt('Cover image URL'), <input {...p('cover_image')} type="url" inputMode="url" maxLength={1000} value={v.cover_image} onChange={(e) => set('cover_image', e.target.value)} />)}
            {row(
              'cover_alt',
              v.cover_image.trim() ? 'Cover image alt text' : opt('Cover image alt text'),
              <input {...p('cover_alt')} required={!!v.cover_image.trim()} value={v.cover_alt} maxLength={300} onChange={(e) => set('cover_alt', e.target.value)} />,
              '',
              'Describes the image for people who can’t see it. Required when there is a cover image.',
            )}
            {v.cover_image.trim() && (
              <div>
                <CoverPreview key={v.cover_image} url={v.cover_image.trim()} alt={v.cover_alt} />
              </div>
            )}
          </section>
          <section aria-labelledby={`${uid}-seo`} className={box}>
            <h3 id={`${uid}-seo`} className="text-sm font-semibold text-ink">
              Search and sharing
            </h3>
            {row(
              'description',
              opt('Short description'),
              <textarea {...p('description')} rows={3} maxLength={320} value={v.description} onChange={(e) => set('description', e.target.value)} />,
              `${v.description.length} of 320 characters`,
            )}
            {row('seo_title', opt('SEO title'), <input {...p('seo_title')} maxLength={120} value={v.seo_title} onChange={(e) => set('seo_title', e.target.value)} />, `${v.seo_title.length} of 120 characters. Left blank, the title is used.`)}
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">How it may look on Google</p>
              <div className="rounded-btn border border-line bg-lab p-3" aria-label="Google result preview" role="group">
                <p className="truncate text-xs text-body">militiainstitute.com › blog › {slugPart}</p>
                <p className="mt-0.5 text-lg leading-snug text-blue">{clip(v.seo_title.trim() || v.title.trim() || 'Post title', 60)}</p>
                <p className="mt-0.5 text-sm text-body">{clip(v.description.trim() || 'Add a short description so search results show a summary of this post.', 160)}</p>
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">How it may look when shared</p>
              <div className="overflow-hidden rounded-btn border border-line" role="group" aria-label="Social card preview">
                {v.cover_image.trim() ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={v.cover_image.trim()} alt="" className="aspect-[1.91/1] w-full bg-lab object-cover" />
                ) : (
                  <div className="flex aspect-[1.91/1] items-center justify-center bg-lab text-sm text-body">No cover image</div>
                )}
                <div className="space-y-0.5 p-3">
                  <p className="text-xs uppercase tracking-wide text-body">militiainstitute.com</p>
                  <p className="text-sm font-semibold text-ink">{clip(v.title.trim() || 'Post title', 70)}</p>
                  <p className="text-sm text-body">{clip(v.description.trim(), 110)}</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-line bg-white/95 px-4 py-2.5 backdrop-blur-sm sm:-mx-6 sm:justify-end sm:py-3 sm:px-6 lg:-mx-8 lg:px-8">
        <span className="basis-full text-xs text-body sm:mr-auto sm:basis-auto sm:text-sm" aria-live="polite">
          <span className="tabular-nums">
            {words} {words === 1 ? 'word' : 'words'} · {readMin} min read
          </span>
          {dirty ? <span> · Unsaved changes</span> : null}
        </span>
        <Link href="/admin/blog" onClick={confirmLeave} className={`${BTN_SECONDARY} flex-1 sm:flex-none`}>
          Cancel
        </Link>
        <button type="submit" disabled={busy} className={`${BTN_PRIMARY} flex-1 disabled:opacity-70 sm:flex-none`}>
          {busy ? 'Saving…' : post ? 'Save changes' : 'Create post'}
        </button>
      </div>
    </form>
  );
}
