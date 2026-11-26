'use client';

import { useId, useRef, useState } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import { createPost, updatePost } from '@/app/admin/(panel)/blog/actions';
import { slugify } from '@/app/admin/(panel)/blog/slug';
import { istDate } from '@/app/admin/(panel)/_data/range';
import Prose from '@/app/blog/Prose';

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

export const CATEGORIES = ['Careers', 'Courses', 'Repair guides'];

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

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-2 text-sm font-semibold text-error">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 flex-none">
        <path d="M8.3 2.5h7.4l5.8 5.8v7.4l-5.8 5.8H8.3l-5.8-5.8V8.3z" />
        <path d="M12 7.5v5.5M12 16.5h.01" />
      </svg>
      <span>{text}</span>
    </p>
  );
}

function CoverPreview({ url, alt }: { url: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <p className="mt-2 text-sm text-body">Couldn&apos;t load this image.</p>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} onError={() => setFailed(true)} className="mt-2 aspect-[2/1] w-full rounded-btn border border-line bg-lab object-cover" />;
}

const TOOL = `${BTN_SECONDARY} !min-h-[44px] px-3`;

export default function PostEditor({ post, slugs, label = 'Edit', className = BTN_SECONDARY }: { post?: PostRow; slugs: string[]; label?: string; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const uid = useId();
  const [v, setV] = useState(init(post));
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [img, setImg] = useState<{ url: string; alt: string } | null>(null);
  const [imgErr, setImgErr] = useState('');
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);

  const open = () => {
    setV(init(post)); setSlugTouched(!!post); setTab('write'); setImg(null); setImgErr(''); setErrs({}); setFormErr('');
    ref.current?.showModal();
  };
  const close = () => { if (!busy) ref.current?.close(); };
  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV((p) => ({ ...p, [k]: val }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErrs({}); setFormErr('');
    try {
      const res = post ? await updatePost(post.slug, v) : await createPost(v);
      if ('error' in res) {
        setErrs(res.fieldErrors ?? {});
        setFormErr(res.fieldErrors ? '' : res.error);
        sileo.error({ title: res.error });
      } else {
        sileo.success({ title: post ? 'Post saved' : 'Post created' });
        ref.current?.close();
      }
    } finally {
      setBusy(false);
    }
  };

  // Wraps the selection (or inserts a placeholder) and restores focus.
  const edit = (before: string, after: string, placeholder: string) => {
    const ta = area.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e2, value } = ta;
    const sel = value.slice(s, e2) || placeholder;
    set('content', value.slice(0, s) + before + sel + after + value.slice(e2));
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(s + before.length, s + before.length + sel.length); });
  };
  const line = (prefix: string, placeholder: string) => {
    const ta = area.current;
    if (!ta) return;
    const { value, selectionStart: pos } = ta;
    const start = value.lastIndexOf('\n', pos - 1) + 1;
    const nl = value.indexOf('\n', pos);
    const end = nl === -1 ? value.length : nl;
    const add = prefix + (start === end ? placeholder : '');
    set('content', value.slice(0, start) + add + value.slice(start));
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(start + prefix.length, start + add.length + (end - start)); });
  };
  const insertImage = () => {
    if (!img) return;
    if (!/^https:\/\/[^\s/]+\S*$/i.test(img.url.trim())) return setImgErr('Enter an image address starting with https://.');
    if (!img.alt.trim()) return setImgErr('Describe the image for people who cannot see it.');
    const alt = img.alt.trim().replace(/[\[\]]/g, '');
    const ta = area.current;
    const pos = ta?.selectionEnd ?? v.content.length;
    const md = `![${alt}](${img.url.trim().replace(/\)/g, '%29')})`;
    set('content', v.content.slice(0, pos) + md + v.content.slice(pos));
    setImg(null); setImgErr('');
    requestAnimationFrame(() => { ta?.focus(); ta?.setSelectionRange(pos + md.length, pos + md.length); });
  };

  const words = v.content.trim() ? v.content.trim().split(/\s+/).length : 0;
  const minLevel = Math.min(6, ...[...v.content.matchAll(/^(#{1,6})\s/gm)].map((m) => m[1].length));
  const p = (k: keyof Values) => ({
    id: `${uid}-${k}`,
    'aria-invalid': !!errs[k] || undefined,
    'aria-describedby': errs[k] ? `${uid}-${k}-err` : undefined,
    className: `${INPUT} aria-invalid:border-error aria-invalid:bg-error-bg`,
  });
  const row = (k: keyof Values, text: string, el: React.ReactNode, cls = '', hint?: string) => (
    <div className={cls}>
      <label htmlFor={`${uid}-${k}`} className={LABEL}>{text}</label>
      {el}
      {hint && <p className="mt-1.5 text-sm tabular-nums text-body">{hint}</p>}
      <FieldError id={`${uid}-${k}-err`} text={errs[k]} />
    </div>
  );
  const tabCls = (on: boolean) => `${BTN_SECONDARY} ${on ? '!border-blue !text-blue-deep' : ''}`;

  return (
    <>
      <button type="button" onClick={open} aria-label={post ? `Edit ${post.title}` : undefined} className={className}>{label}</button>
      <dialog
        ref={ref}
        aria-labelledby={`${uid}-t`}
        onCancel={(e) => { if (busy) e.preventDefault(); }}
        className="m-auto max-h-[94dvh] w-[min(56rem,calc(100%-1rem))] overflow-y-auto rounded-card border border-line bg-white p-0 text-ink backdrop:bg-navy/40 open:motion-safe:animate-rise"
      >
        <form onSubmit={save} noValidate className="p-4 sm:p-6">
          <h2 id={`${uid}-t`} className="text-lg font-semibold text-ink">{post ? 'Edit post' : 'New post'}</h2>
          {formErr && <p role="alert" className="mt-3 rounded-btn border border-error bg-error-bg p-3 text-sm font-semibold text-error">{formErr}</p>}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {row('title', 'Title', <input {...p('title')} value={v.title} maxLength={200} onChange={(e) => { const t = e.target.value; setV((o) => ({ ...o, title: t, slug: slugTouched ? o.slug : slugify(t) })); }} />, 'sm:col-span-2')}
            {row('slug', 'Slug', <input {...p('slug')} value={v.slug} maxLength={120} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value); }} />, '', `/blog/${v.slug || slugify(v.title) || '…'}`)}
            {row('category', 'Category', <select {...p('category')} value={v.category} onChange={(e) => set('category', e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>)}
            {row('author', 'Author', <input {...p('author')} value={v.author} maxLength={80} onChange={(e) => set('author', e.target.value)} />)}
            {row('date', 'Date', <input {...p('date')} type="date" value={v.date} onChange={(e) => set('date', e.target.value)} />)}
            {row('status', 'Status', <select {...p('status')} value={v.status} onChange={(e) => set('status', e.target.value as Values['status'])}><option value="draft">Draft</option><option value="published">Published</option></select>)}
            {row('description', 'Short description', <textarea {...p('description')} rows={3} value={v.description} onChange={(e) => set('description', e.target.value)} />, 'sm:col-span-2', `${v.description.length} of 320 characters`)}
            {row('seo_title', 'SEO title', <input {...p('seo_title')} value={v.seo_title} onChange={(e) => set('seo_title', e.target.value)} />, 'sm:col-span-2', `${v.seo_title.length} of 120 characters`)}
            {row('cover_image', 'Cover image URL', <input {...p('cover_image')} type="url" inputMode="url" value={v.cover_image} onChange={(e) => set('cover_image', e.target.value)} />, 'sm:col-span-2')}
            {row('cover_alt', 'Cover image alt text', <input {...p('cover_alt')} value={v.cover_alt} maxLength={300} onChange={(e) => set('cover_alt', e.target.value)} />, 'sm:col-span-2')}
            {v.cover_image.trim() && <div className="sm:col-span-2"><CoverPreview key={v.cover_image} url={v.cover_image.trim()} alt={v.cover_alt} /></div>}
          </div>

          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span id={`${uid}-body`} className="mr-auto text-sm font-medium text-ink">Body (Markdown) <span className="font-normal tabular-nums text-body">· {words} words</span></span>
              <button type="button" onClick={() => setTab('write')} aria-pressed={tab === 'write'} className={tabCls(tab === 'write')}>Write</button>
              <button type="button" onClick={() => setTab('preview')} aria-pressed={tab === 'preview'} className={tabCls(tab === 'preview')}>Preview</button>
            </div>
            {tab === 'write' ? (
              <>
                <div className="mt-2 flex flex-wrap gap-2" role="toolbar" aria-label="Formatting">
                  <button type="button" onClick={() => line('## ', 'Heading')} className={TOOL}>Heading</button>
                  <button type="button" onClick={() => edit('**', '**', 'bold text')} className={TOOL}>Bold</button>
                  <button type="button" onClick={() => edit('[', '](https://)', 'link text')} className={TOOL}>Link</button>
                  <button type="button" onClick={() => line('- ', 'List item')} className={TOOL}>List</button>
                  <button type="button" onClick={() => { setImg(img ? null : { url: '', alt: '' }); setImgErr(''); }} aria-expanded={!!img} className={TOOL}>Add image</button>
                </div>
                {img && (
                  <div className="mt-2 grid gap-3 rounded-btn border border-line bg-lab p-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor={`${uid}-iu`} className={LABEL}>Image URL</label>
                      <input id={`${uid}-iu`} type="url" inputMode="url" value={img.url} onChange={(e) => setImg({ ...img, url: e.target.value })} className={INPUT} />
                    </div>
                    <div>
                      <label htmlFor={`${uid}-ia`} className={LABEL}>Alt text</label>
                      <input id={`${uid}-ia`} value={img.alt} onChange={(e) => setImg({ ...img, alt: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); insertImage(); } }} className={INPUT} />
                    </div>
                    <div className="sm:col-span-2"><FieldError id={`${uid}-ie`} text={imgErr} /></div>
                    <div className="flex gap-2 sm:col-span-2">
                      <button type="button" onClick={insertImage} className={BTN_PRIMARY}>Insert image</button>
                      <button type="button" onClick={() => { setImg(null); setImgErr(''); }} className={BTN_SECONDARY}>Cancel</button>
                    </div>
                  </div>
                )}
                <textarea
                  ref={area}
                  aria-labelledby={`${uid}-body`}
                  aria-invalid={!!errs.content || undefined}
                  aria-describedby={errs.content ? `${uid}-content-err` : undefined}
                  rows={16}
                  value={v.content}
                  onChange={(e) => set('content', e.target.value)}
                  className={`${INPUT} mt-2 resize-y font-mono text-sm leading-relaxed aria-invalid:border-error aria-invalid:bg-error-bg`}
                />
                <FieldError id={`${uid}-content-err`} text={errs.content} />
              </>
            ) : (
              <div className="mt-2 min-h-40 rounded-btn border border-line p-4">
                {v.content.trim() ? <Prose content={v.content} minLevel={minLevel} slugs={new Set(slugs)} /> : <p className="text-sm text-body">Nothing to preview yet.</p>}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={close} disabled={busy} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" disabled={busy} className={`${BTN_PRIMARY} disabled:opacity-70`}>{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
