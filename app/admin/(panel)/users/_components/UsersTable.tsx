'use client';

import { useState, useTransition } from 'react';
import { sileo } from 'sileo';
import DataTable, { type Column } from '@/app/admin/(panel)/_components/ui/DataTable';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';
import { FOCUS } from '@/app/admin/(panel)/_components/ui/styles';
import { ROLE_LABELS, type Role } from '@/app/admin/(panel)/_data/constants';
import { deleteUser, setRole } from '@/app/admin/(panel)/users/actions';

export type UserRow = { id: string; email: string; role: Role; lastSignIn: string; created: string; isMe: boolean };

const TONES = { admin: 'accent', viewer: 'neutral', none: 'neutral' } as const;

function Controls({ user }: { user: UserRow }) {
  const [role, setRoleState] = useState<Role>(user.role);
  const [pending, start] = useTransition();

  const change = (next: Role) => {
    const prev = role;
    setRoleState(next);
    start(async () => {
      const res = await setRole(user.id, next).catch(() => ({ error: 'Could not update access. Try again.' }));
      if ('error' in res) {
        setRoleState(prev);
        sileo.error({ title: res.error });
      } else sileo.success({ title: 'Access updated' });
    });
  };

  const remove = async () => {
    const res = await deleteUser(user.id);
    if ('error' in res) sileo.error({ title: res.error });
    else sileo.success({ title: 'User deleted' });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={`Access for ${user.email}`}
        value={role}
        disabled={user.isMe || pending}
        onChange={(e) => change(e.target.value as Role)}
        className={`min-h-[44px] rounded-btn border border-line bg-lab px-2 text-sm text-ink disabled:opacity-70 ${FOCUS}`}
      >
        {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
          <option key={r} value={r}>{ROLE_LABELS[r]}</option>
        ))}
      </select>
      <ConfirmDelete
        what="user"
        name={user.email}
        note="They will no longer be able to sign in. This can't be undone."
        onConfirm={remove}
        disabled={user.isMe || pending}
      />
    </div>
  );
}

const columns: Column<UserRow>[] = [
  {
    key: 'email',
    label: 'Email',
    mobile: 'primary',
    render: (u) => (
      <span className="break-all">
        {u.email}
        {u.isMe && <span className="ml-1.5 font-normal text-body">(you)</span>}
      </span>
    ),
  },
  { key: 'role', label: 'Access', mobile: 'meta', render: (u) => <StatusTag tone={TONES[u.role]}>{ROLE_LABELS[u.role]}</StatusTag> },
  { key: 'lastSignIn', label: 'Last sign-in (IST)', mobile: 'meta', render: (u) => <span className="whitespace-nowrap">{u.lastSignIn}</span> },
  { key: 'created', label: 'Created', mobile: 'meta', render: (u) => <span className="whitespace-nowrap">{u.created}</span> },
  { key: 'controls', label: 'Manage', mobile: 'meta', render: (u) => <Controls user={u} /> },
];

export default function UsersTable({ rows }: { rows: UserRow[] }) {
  return <DataTable caption="Users" columns={columns} rows={rows} rowKey={(u) => u.id} />;
}
