// Headings (outside code fences) as [level, plain text]. Own file so node tests can import it without Next.
export function headings(md: string): [number, string][] {
  const body = md.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[`~]*[ \t]*$|(?![\s\S]))/gm, '');
  return [...body.matchAll(/^(#{1,6})\s+(.+?)\s*$/gm)].map((m) => [m[1].length, m[2].replace(/\*\*|\[([^\]]*)\]\([^)]*\)/g, '$1').trim()]);
}
