'use client';

import { useState } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, CARD, INPUT, LINK_BTN } from '@/app/admin/(panel)/_components/ui/styles';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import DataTable, { type Column } from '@/app/admin/(panel)/_components/ui/DataTable';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';
import { useRole } from '@/app/admin/(panel)/_components/RoleContext';
import Link from 'next/link';
import type { PostRow } from '@/app/admin/(panel)/blog/_components/PostEditor';
import { CATEGORIES } from '@/app/admin/(panel)/_data/constants';
import { deletePost } from '@/app/admin/(panel)/blog/actions';

export type ListPost = Omit<PostRow, 'content'> & { day: string; words: number };

export default function PostsList({ posts }: { posts: ListPost[] }) {
  const canEdit = useRole() === 'admin';
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [cat, setCat] = useState('all');

  const q = search.trim().toLowerCase();
  const rows = posts.filter((p) => (status === 'all' || p.status === status) && (cat === 'all' || p.category === cat) && (!q || p.title.toLowerCase().includes(q) || p.slug.includes(q)));

  const cols: Column<ListPost>[] = [
    { key: 'title', label: 'Title', render: (p) => <>{p.title}<span className="block text-xs font-normal tabular-nums text-body">{p.words.toLocaleString('en-IN')} words</span></> },
    { key: 'status', label: 'Status', render: (p) => <StatusTag tone={p.status === 'published' ? 'accent' : 'neutral'}>{p.status === 'published' ? 'Published' : 'Draft'}</StatusTag> },
    { key: 'category', label: 'Category' },
    { key: 'day', label: 'Date', render: (p) => <span className="whitespace-nowrap tabular-nums">{p.day}</span> },
    {
      key: 'actions', label: 'Actions', align: 'right',
      render: (p) => (
        <span className="inline-flex flex-wrap items-center justify-end">
          {canEdit && <Link href={`/admin/blog/${p.slug}/edit`} aria-label={`Edit ${p.title}`} className={LINK_BTN}>Edit</Link>}
          {p.status === 'published' && (
            <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${p.title} on site (opens in a new tab)`} className={LINK_BTN}>View on site</a>
          )}
          {canEdit && (
            <ConfirmDelete
              what="post"
              name={p.title}
              triggerClassName={LINK_BTN}
              onConfirm={async () => {
                const res = await deletePost(p.slug);
                if ('error' in res) sileo.error({ title: res.error });
                else sileo.success({ title: 'Post deleted' });
              }}
            />
          )}
        </span>
      ),
    },
  ];

  return (
    <section aria-labelledby="blog-h" className="space-y-4">
      <h2 id="blog-h" className="sr-only">Blog posts</h2>
      <div className={`${CARD} flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between`}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,16rem)_auto_auto]">
          <div>
            <label htmlFor="blog-search" className="sr-only">Search posts</label>
            <input id="blog-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search posts" className={INPUT} />
          </div>
          <div>
            <label htmlFor="blog-status" className="sr-only">Filter by status</label>
            <select id="blog-status" value={status} onChange={(e) => setStatus(e.target.value)} className={INPUT}>
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div>
            <label htmlFor="blog-cat" className="sr-only">Filter by category</label>
            <select id="blog-cat" value={cat} onChange={(e) => setCat(e.target.value)} className={INPUT}>
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        {canEdit && <Link href="/admin/blog/new" className={`${BTN_PRIMARY} shrink-0`}>New post</Link>}
      </div>
      {rows.length === 0 ? (
        <EmptyState
          title={posts.length === 0 ? 'No posts yet' : 'No posts match'}
          hint={posts.length === 0 ? 'Write your first career article or repair guide.' : 'Try a different search or filter.'}
        />
      ) : (
        <div className={`${CARD} p-5 sm:p-6`}>
          <DataTable caption="Blog posts" columns={cols} rows={rows} rowKey={(p) => p.slug} />
        </div>
      )}
    </section>
  );
}
