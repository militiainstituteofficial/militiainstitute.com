'use client';

import { useState, useTransition } from 'react';
import { sileo } from 'sileo';
import DataTable, { type Column } from '@/app/admin/(panel)/_components/ui/DataTable';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';
import { BTN_SECONDARY, FOCUS } from '@/app/admin/(panel)/_components/ui/styles';
import { ROLE_LABELS, type Role } from '@/app/admin/(panel)/_data/constants';
import SectionPicker from '@/app/admin/(panel)/users/_components/SectionPicker';
import { deleteUser, setRole, setSections } from '@/app/admin/(panel)/users/actions';
import Select from '@/app/admin/(panel)/_components/ui/Select';

export type UserRow = { id: string; email: string; role: Role; sections: string[]; lastSignIn: string; created: string; isMe: boolean };

const TONES = { admin: 'accent', editor: 'neutral', viewer: 'neutral', none: 'neutral' } as const;

function Controls({ user }: { user: UserRow }) {
  const [role, setRoleState] = useState<Role>(user.role);
  const [sections, setSectionsState] = useState(user.sections);
  const [pending, start] = useTransition();

  const change = (next: Role) => {
    const prev = role;
    const prevSections = sections;
    setRoleState(next);
    setSectionsState([]); // the server clears sections on every role change
    start(async () => {
      const res = await setRole(user.id, next).catch(() => ({ error: 'Could not update access. Try again.' }));
      if ('error' in res) {
        setRoleState(prev);
        setSectionsState(prevSections);
        sileo.error({ title: res.error });
      } else sileo.success({ title: 'Access updated' });
    });
  };

  const saveSections = () =>
    start(async () => {
      const res = await setSections(user.id, sections).catch(() => ({ error: 'Could not update sections. Try again.' }));
      if ('error' in res) sileo.error({ title: res.error });
      else sileo.success({ title: 'Sections updated' });
    });

  const remove = async () => {
    const res = await deleteUser(user.id);
    if ('error' in res) sileo.error({ title: res.error });
    else sileo.success({ title: 'User deleted' });
  };

  return (
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
      <Select
        aria-label={`Access for ${user.email}`}
        value={role}
        disabled={user.isMe || pending}
        onChange={(v) => change(v as Role)}
        options={(Object.keys(ROLE_LABELS) as Role[]).map((r) => ({ value: r, label: ROLE_LABELS[r] }))}
        className={`min-h-[44px] rounded-btn border border-line bg-lab pl-3 pr-2 text-sm text-ink disabled:opacity-70 ${FOCUS}`}
      />
      {role === 'editor' && !user.isMe && (
        <div className="flex basis-full flex-wrap items-center gap-2 sm:justify-end">
          <SectionPicker value={sections} onChange={setSectionsState} disabled={pending} />
          <button type="button" onClick={saveSections} disabled={pending} className={BTN_SECONDARY}>Save sections</button>
        </div>
      )}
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
      <span className="block break-all sm:min-w-[12rem]">
        {u.email}
        {u.isMe && <span className="ml-1.5 font-normal text-body">(you)</span>}
      </span>
    ),
  },
  { key: 'role', label: 'Access', mobile: 'meta', render: (u) => <StatusTag tone={TONES[u.role]}>{ROLE_LABELS[u.role]}</StatusTag> },
  { key: 'lastSignIn', label: 'Last sign-in (IST)', mobile: 'meta', render: (u) => <span className="whitespace-nowrap">{u.lastSignIn}</span> },
  { key: 'created', label: 'Created', mobile: 'meta', render: (u) => <span className="whitespace-nowrap">{u.created}</span> },
  { key: 'controls', label: 'Manage', align: 'right', mobile: 'full', render: (u) => <Controls user={u} /> },
];

export default function UsersTable({ rows }: { rows: UserRow[] }) {
  return <DataTable caption="Users" columns={columns} rows={rows} rowKey={(u) => u.id} />;
}
