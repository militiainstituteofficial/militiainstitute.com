import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { Markdown } from '@tiptap/markdown';

/** Only these link targets are allowed; anything else (javascript:, data:, ...) is rejected. */
export const isSafeUrl = (url: string) => /^(https?:\/\/[^\s/]+|mailto:[^\s]+|tel:[+\d][\d\s().-]*$|\/(?!\/))/i.test(url.trim());

/** The editor schema is limited to what app/blog/Prose.tsx renders from Markdown. */
export const editorExtensions = () => [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    underline: false,
    link: {
      openOnClick: false,
      autolink: true,
      linkOnPaste: true,
      defaultProtocol: 'https',
      protocols: ['mailto', 'tel'],
      isAllowedUri: (url) => isSafeUrl(url),
    },
  }),
  Image.configure({ allowBase64: false }),
  Placeholder.configure({ placeholder: 'Start writing…' }),
  Markdown,
];

/**
 * Prose shifts body headings so the shallowest becomes h2 (the page title is the only h1).
 * The editor only has h2/h3, so apply the same shift (deeper levels clamp to h3) when loading.
 */
export function shiftHeadings(md: string): string {
  const levels = [...md.matchAll(/^(#{1,6})[ \t]/gm)].map((m) => m[1].length);
  if (!levels.length) return md;
  const shift = 2 - Math.min(...levels);
  return md.replace(/^(#{1,6})([ \t])/gm, (_, h: string, sp: string) => '#'.repeat(Math.min(3, Math.max(2, h.length + shift))) + sp);
}
