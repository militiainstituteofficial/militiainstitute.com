'use client';

import { useState } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, CARD, INPUT, LINK_BTN } from '@/app/admin/(panel)/_components/ui/styles';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import DataTable, { type Column } from '@/app/admin/(panel)/_components/ui/DataTable';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';
import { useCanEdit } from '@/app/admin/(panel)/_components/RoleContext';
import Link from 'next/link';
import type { PostRow } from '@/app/admin/(panel)/blog/_components/PostEditor';
import { CATEGORIES } from '@/app/admin/(panel)/_data/constants';
import { deletePost } from '@/app/admin/(panel)/blog/actions';
import Select from '@/app/admin/(panel)/_components/ui/Select';

export type ListPost = Omit<PostRow, 'content'> & { day: string; words: number };

export default function PostsList({ posts }: { posts: ListPost[] }) {
  const canEdit = useCanEdit('blog');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [cat, setCat] = useState('all');

  const q = search.trim().toLowerCase();
  const rows = posts.filter((p) => (status === 'all' || p.status === status) && (cat === 'all' || p.category === cat) && (!q || p.title.toLowerCase().includes(q) || p.slug.includes(q)));

  const cols: Column<ListPost>[] = [
    { key: 'title', label: 'Title', render: (p) => <span className="block break-words sm:min-w-[14rem]">{p.title}<span className="block text-xs font-normal tabular-nums text-body">{p.words.toLocaleString('en-IN')} words</span></span> },
    { key: 'status', label: 'Status', render: (p) => <StatusTag tone={p.status === 'published' ? 'accent' : 'neutral'}>{p.status === 'published' ? 'Published' : 'Draft'}</StatusTag> },
    { key: 'category', label: 'Category', render: (p) => <span className="whitespace-nowrap">{p.category}</span> },
    { key: 'day', label: 'Date', render: (p) => <span className="whitespace-nowrap tabular-nums">{p.day}</span> },
    {
      key: 'actions', label: 'Actions', align: 'right',
      render: (p) => (
        <span className="flex flex-wrap items-center sm:justify-end">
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
    <section aria-labelledby="blog-h" className="space-y-5">
      <h2 id="blog-h" className="sr-only">Blog posts</h2>
      <div className={`${CARD} grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_11rem_11rem_auto]`}>
        <div className="min-w-0 sm:col-span-2 lg:col-span-1">
          <label htmlFor="blog-search" className="sr-only">Search posts</label>
          <input id="blog-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search posts" className={INPUT} />
        </div>
        <div className="min-w-0">
          <label htmlFor="blog-status" className="sr-only">Filter by status</label>
          <Select id="blog-status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'All statuses' }, { value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft' }]} className={INPUT} />
        </div>
        <div className="min-w-0">
          <label htmlFor="blog-cat" className="sr-only">Filter by category</label>
          <Select id="blog-cat" value={cat} onChange={setCat} options={[{ value: 'all', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]} className={INPUT} />
        </div>
        {canEdit && <Link href="/admin/blog/new" className={`${BTN_PRIMARY} sm:col-span-2 lg:col-span-1`}>New post</Link>}
      </div>
      {rows.length === 0 ? (
        <EmptyState
          art="document"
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
