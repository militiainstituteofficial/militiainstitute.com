'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { BTN_PRIMARY, BTN_SECONDARY, FOCUS, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import { editorExtensions, isSafeUrl, shiftHeadings } from '@/app/admin/(panel)/blog/_components/extensions';

type Props = { value: string; onChange: (md: string) => void; invalid?: boolean; describedBy?: string; labelledBy?: string };

const ICONS: Record<string, string> = {
  bold: 'M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z',
  italic: 'M19 4h-9M14 20H5M15 4 9 20',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  ul: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  ol: 'M10 6h10M10 12h10M10 18h10M4 5l1-1v4M3.5 14h2l-2 3h2.5',
  quote: 'M5 7h5v5a4 4 0 0 1-4 4M14 7h5v5a4 4 0 0 1-4 4',
  hr: 'M4 12h16',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01',
  undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
};

function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function Err({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p role="alert" className="flex items-start gap-2 text-sm font-semibold text-error sm:col-span-2">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 flex-none">
        <path d="M8.3 2.5h7.4l5.8 5.8v7.4l-5.8 5.8H8.3l-5.8-5.8V8.3z" />
        <path d="M12 7.5v5.5M12 16.5h.01" />
      </svg>
      <span>{text}</span>
    </p>
  );
}

export default function RichEditor({ value, onChange, invalid, describedBy, labelledBy }: Props) {
  const uid = useId();
  const cb = useRef(onChange);
  cb.current = onChange;
  const [panel, setPanel] = useState<null | 'link' | 'image'>(null);
  const [href, setHref] = useState('');
  const [img, setImg] = useState({ url: '', alt: '' });
  const [err, setErr] = useState('');
  const openLinkRef = useRef<() => void>(() => {});

  const editor = useEditor({
    immediatelyRender: false,
    extensions: editorExtensions(),
    content: shiftHeadings(value),
    contentType: 'markdown',
    onUpdate: ({ editor: e }) => cb.current(e.getMarkdown()),
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        ...(labelledBy ? { 'aria-labelledby': labelledBy } : {}),
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        ...(invalid ? { 'aria-invalid': 'true' } : {}),
        class:
          'prose mx-auto min-h-[24rem] max-w-[42rem] px-4 py-6 focus:outline-none prose-headings:font-bold prose-headings:text-balance prose-headings:text-ink prose-p:text-body prose-li:text-body prose-strong:text-ink prose-a:font-semibold prose-a:text-blue prose-img:rounded-btn prose-img:border prose-img:border-line [&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:text-muted [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-blue',
      },
      handleKeyDown: (_v, e) => {
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          openLinkRef.current();
          return true;
        }
        return false;
      },
    },
  });

  const st = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e?.isActive('heading', { level: 2 }) ? 'h2' : e?.isActive('heading', { level: 3 }) ? 'h3' : 'p',
      bold: !!e?.isActive('bold'),
      italic: !!e?.isActive('italic'),
      link: !!e?.isActive('link'),
      ul: !!e?.isActive('bulletList'),
      ol: !!e?.isActive('orderedList'),
      quote: !!e?.isActive('blockquote'),
      undo: !!e?.can().undo(),
      redo: !!e?.can().redo(),
    }),
  });

  openLinkRef.current = () => {
    if (!editor) return;
    setHref((editor.getAttributes('link').href as string | undefined) ?? '');
    setErr('');
    setPanel('link');
  };

  // Move focus into the first field when a form opens.
  useEffect(() => {
    if (panel) document.getElementById(`${uid}-${panel === 'link' ? 'href' : 'iu'}`)?.focus();
  }, [panel, uid]);

  if (!editor || !st) return <div className="h-[28rem] animate-pulse rounded-btn border border-line bg-lab motion-reduce:animate-none" aria-hidden="true" />;

  const close = () => {
    setPanel(null);
    setErr('');
    editor.chain().focus().run();
  };
  const applyLink = () => {
    let url = href.trim();
    if (!url) return setErr('Enter a web address.');
    if (!/^([a-z][a-z0-9+.-]*:|\/)/i.test(url) && /^[^\s/]+\.[^\s/]+/.test(url)) url = `https://${url}`;
    if (!isSafeUrl(url)) return setErr('Use an address starting with https://, http://, mailto:, tel: or /.');
    const c = editor.chain().focus().extendMarkRange('link');
    if (editor.state.selection.empty && !editor.isActive('link')) c.insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run();
    else c.setLink({ href: url }).run();
    setPanel(null);
  };
  const removeLink = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setPanel(null);
  };
  const insertImage = () => {
    const url = img.url.trim();
    if (!/^https:\/\/[^\s/]+\S*$/i.test(url)) return setErr('Enter an image address starting with https://.');
    if (!img.alt.trim()) return setErr('Describe the image for people who cannot see it.');
    editor.chain().focus().setImage({ src: url, alt: img.alt.trim().replace(/[[\]]/g, '') }).run();
    setImg({ url: '', alt: '' });
    setPanel(null);
  };

  const btn = (name: string, label: string, run: () => void, pressed?: boolean, disabled?: boolean) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={run}
      className={`inline-flex size-11 items-center justify-center rounded-btn transition-colors duration-200 disabled:opacity-40 ${FOCUS} ${pressed ? 'bg-blue/10 text-blue-deep' : 'text-ink hover:bg-lab'}`}
    >
      <Icon name={name} />
    </button>
  );
  const sep = <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />;
  const form = 'grid gap-3 border-t border-line bg-lab p-3 sm:grid-cols-2';

  return (
    <div className={`rounded-btn border bg-white ${invalid ? 'border-error' : 'border-line'}`}>
      <div className="sticky top-[var(--admin-header-h,4rem)] z-10 rounded-t-btn border-b border-line bg-white">
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 p-1">
          <select
            aria-label="Text style"
            value={st.block}
            onChange={(e) => {
              const c = editor.chain().focus();
              if (e.target.value === 'p') c.setParagraph().run();
              else c.toggleHeading({ level: e.target.value === 'h2' ? 2 : 3 }).run();
            }}
            className={`min-h-[44px] rounded-btn border border-line bg-white px-2 text-sm font-medium text-ink ${FOCUS}`}
          >
            <option value="p">Paragraph</option>
            <option value="h2">Heading</option>
            <option value="h3">Subheading</option>
          </select>
          {sep}
          {btn('bold', 'Bold (Ctrl+B)', () => editor.chain().focus().toggleBold().run(), st.bold)}
          {btn('italic', 'Italic (Ctrl+I)', () => editor.chain().focus().toggleItalic().run(), st.italic)}
          {btn('link', 'Link (Ctrl+K)', () => (panel === 'link' ? close() : openLinkRef.current()), st.link)}
          {sep}
          {btn('ul', 'Bulleted list', () => editor.chain().focus().toggleBulletList().run(), st.ul)}
          {btn('ol', 'Numbered list', () => editor.chain().focus().toggleOrderedList().run(), st.ol)}
          {btn('quote', 'Quote', () => editor.chain().focus().toggleBlockquote().run(), st.quote)}
          {btn('hr', 'Divider', () => editor.chain().focus().setHorizontalRule().run())}
          {btn(
            'image',
            'Image',
            () => {
              setErr('');
              setPanel(panel === 'image' ? null : 'image');
            },
            panel === 'image',
          )}
          {sep}
          {btn('undo', 'Undo (Ctrl+Z)', () => editor.chain().focus().undo().run(), undefined, !st.undo)}
          {btn('redo', 'Redo (Ctrl+Shift+Z)', () => editor.chain().focus().redo().run(), undefined, !st.redo)}
        </div>
        {panel === 'link' && (
          <div className={form} onKeyDown={(e) => e.key === 'Escape' && close()}>
            <div className="sm:col-span-2">
              <label htmlFor={`${uid}-href`} className={LABEL}>
                Link address
              </label>
              <input
                id={`${uid}-href`}
                value={href}
                inputMode="url"
                placeholder="https://"
                onChange={(e) => setHref(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyLink();
                  }
                }}
                className={INPUT}
              />
            </div>
            <Err text={err} />
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <button type="button" onClick={applyLink} className={BTN_PRIMARY}>
                Apply
              </button>
              {st.link && (
                <button type="button" onClick={removeLink} className={BTN_SECONDARY}>
                  Remove link
                </button>
              )}
              <button type="button" onClick={close} className={BTN_SECONDARY}>
                Cancel
              </button>
            </div>
          </div>
        )}
        {panel === 'image' && (
          <div className={form} onKeyDown={(e) => e.key === 'Escape' && close()}>
            <div>
              <label htmlFor={`${uid}-iu`} className={LABEL}>
                Image URL
              </label>
              <input id={`${uid}-iu`} type="url" inputMode="url" value={img.url} onChange={(e) => setImg({ ...img, url: e.target.value })} className={INPUT} />
            </div>
            <div>
              <label htmlFor={`${uid}-ia`} className={LABEL}>
                Alt text
              </label>
              <input
                id={`${uid}-ia`}
                value={img.alt}
                onChange={(e) => setImg({ ...img, alt: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    insertImage();
                  }
                }}
                className={INPUT}
              />
            </div>
            <Err text={err} />
            <div className="flex gap-2 sm:col-span-2">
              <button type="button" onClick={insertImage} className={BTN_PRIMARY}>
                Insert image
              </button>
              <button type="button" onClick={close} className={BTN_SECONDARY}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
