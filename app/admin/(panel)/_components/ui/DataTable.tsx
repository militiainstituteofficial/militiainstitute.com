import type { ReactNode } from 'react';

export type Column<T> = {
  key: string;
  label: string;
  align?: 'left' | 'right';
  render?: (row: T) => ReactNode;
  /** In the stacked card: the title line, a label/value pair, hidden, or a full-width row (e.g. actions; the label stays for screen readers). */
  mobile?: 'primary' | 'meta' | 'hide' | 'full';
};

// Full table from this breakpoint up, stacked cards below it. Wide tables (many columns) pick a later one.
const SHOW = { sm: ['hidden sm:block', 'sm:hidden'], md: ['hidden md:block', 'md:hidden'], lg: ['hidden lg:block', 'lg:hidden'], xl: ['hidden xl:block', 'xl:hidden'] } as const;

export default function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  empty,
  breakpoint = 'sm',
}: {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  /** Must be unique per row; the index is there for rows with no natural id. */
  rowKey: (row: T, index: number) => string;
  empty?: ReactNode;
  breakpoint?: keyof typeof SHOW;
}) {
  if (rows.length === 0 && empty) return <>{empty}</>;

  const cell = (row: T, c: Column<T>): ReactNode =>
    c.render ? c.render(row) : ((row as Record<string, unknown>)[c.key] as ReactNode);
  const primary = columns.find((c) => c.mobile === 'primary') ?? columns[0];
  const meta = columns.filter((c) => c !== primary && c.mobile !== 'hide');
  const [wide, narrow] = SHOW[breakpoint];

  return (
    <>
      <div className={`overflow-x-auto ${wide}`}>
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line">
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={`px-3 pb-3 align-bottom text-xs font-semibold leading-tight text-body first:pl-0 last:pr-0 ${c.align === 'right' ? 'text-right' : ''}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-sm">
            {rows.map((row, ri) => (
              <tr key={rowKey(row, ri)} className="transition-colors duration-200 hover:bg-lab">
                {columns.map((c, i) => {
                  const cls = `px-3 py-3.5 align-middle first:pl-0 last:pr-0 ${c.align === 'right' ? 'whitespace-nowrap text-right tabular-nums' : ''}`;
                  return i === 0 ? (
                    <th key={c.key} scope="row" className={`${cls} font-semibold text-ink break-words`}>{cell(row, c)}</th>
                  ) : (
                    <td key={c.key} className={`${cls} text-ink`}>{cell(row, c)}</td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className={`divide-y divide-line ${narrow}`} aria-label={caption}>
        {rows.map((row, ri) => (
          <li key={rowKey(row, ri)} className="py-3.5">
            <p className="text-sm font-semibold text-ink break-words">{cell(row, primary)}</p>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
              {meta.map((c) => (
                <div key={c.key} className={`min-w-0 ${c.mobile === 'full' ? 'col-span-2 sm:col-span-4' : ''}`}>
                  <dt className={c.mobile === 'full' ? 'sr-only' : 'text-body'}>{c.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium tabular-nums text-ink break-words">{cell(row, c)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
