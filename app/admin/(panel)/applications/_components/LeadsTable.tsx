'use client';

import { useState, useTransition } from 'react';
import { STATUS_LABELS } from '@/app/admin/(panel)/_data/constants';
import { sileo } from 'sileo';
import DataTable, { type Column } from '@/app/admin/(panel)/_components/ui/DataTable';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import { FOCUS } from '@/app/admin/(panel)/_components/ui/styles';
import { useCanEdit } from '@/app/admin/(panel)/_components/RoleContext';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';
import EditLead from '@/app/admin/(panel)/applications/_components/EditLead';
import { deleteLead, updateLeadStatus } from '@/app/admin/(panel)/applications/actions';

export type Lead = {
  id: string;
  day: string;
  kind: string;
  name: string;
  phone: string;
  course: string | null;
  district: string;
  town: string;
  message: string;
  notes: string;
  place: string;
  channel: string | null;
  status: string;
};


const KIND_LABELS: Record<string, string> = { application: 'Application', enquiry: 'Enquiry' };
const cap = (s: string | null) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '-');

function StatusSelect({ lead }: { lead: Lead }) {
  const canEdit = useCanEdit('applications');
  const [value, setValue] = useState(lead.status);
  const [pending, start] = useTransition();

  const change = (next: string) => {
    const prev = value;
    setValue(next);
    start(async () => {
      try {
        const res = await updateLeadStatus(lead.id, next);
        if ('error' in res) {
          setValue(prev);
          sileo.error({ title: res.error });
        } else sileo.success({ title: 'Status updated' });
      } catch {
        setValue(prev);
        sileo.error({ title: 'Could not update the status. Check your connection and try again.' });
      }
    });
  };

  return (
    <select
      aria-label={`Status for ${lead.name}`}
      value={value}
      disabled={!canEdit || pending}
      onChange={(e) => change(e.target.value)}
      className={`min-h-[44px] rounded-btn border border-line bg-lab px-2 text-sm text-ink disabled:opacity-70 ${FOCUS}`}
    >
      {Object.entries(STATUS_LABELS).map(([k, label]) => (
        <option key={k} value={k}>{label}</option>
      ))}
    </select>
  );
}

function Manage({ lead }: { lead: Lead }) {
  // A rejected delete is left for ConfirmDelete, which keeps its dialog open and shows the error.
  const remove = async () => {
    const res = await deleteLead(lead.id);
    if ('error' in res) sileo.error({ title: res.error });
    else sileo.success({ title: lead.kind === 'enquiry' ? 'Enquiry deleted' : 'Application deleted' });
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <EditLead lead={lead} />
      <ConfirmDelete what={lead.kind === 'enquiry' ? 'enquiry' : 'application'} name={lead.name} note="Their details and notes will be removed. This can't be undone." onConfirm={remove} />
    </div>
  );
}

const columns: Column<Lead>[] = [
  { key: 'day', label: 'Date', mobile: 'meta', render: (l) => <span className="whitespace-nowrap">{l.day}</span> },
  { key: 'name', label: 'Name', mobile: 'primary' },
  {
    key: 'kind',
    label: 'Type',
    mobile: 'meta',
    render: (l) => <StatusTag tone={l.kind === 'application' ? 'accent' : 'neutral'}>{KIND_LABELS[l.kind] ?? l.kind}</StatusTag>,
  },
  {
    key: 'phone',
    label: 'Phone',
    mobile: 'meta',
    render: (l) => (
      <a href={`tel:+91${l.phone}`} className={`whitespace-nowrap font-medium text-blue hover:text-blue-deep ${FOCUS}`}>{l.phone}</a>
    ),
  },
  { key: 'course', label: 'Course', mobile: 'meta', render: (l) => l.course ?? '-' },
  { key: 'place', label: 'District / town', mobile: 'meta' },
  { key: 'channel', label: 'Channel', mobile: 'meta', render: (l) => cap(l.channel) },
  // Keyed by status so a revalidated value (e.g. changed by another admin) resets the local state.
  { key: 'status', label: 'Status', mobile: 'meta', render: (l) => <StatusSelect key={l.status} lead={l} /> },
  {
    key: 'notes',
    label: 'Notes',
    mobile: 'meta',
    render: (l) => (l.notes ? <span title={l.notes} className="block max-w-[14rem] truncate">{l.notes}</span> : '-'),
  },
];
const manageColumn: Column<Lead> = { key: 'manage', label: 'Manage', mobile: 'meta', render: (l) => <Manage lead={l} /> };

export default function LeadsTable({ rows }: { rows: Lead[] }) {
  const isAdmin = useCanEdit('applications');
  return <DataTable caption="Applications and enquiries" columns={isAdmin ? [...columns, manageColumn] : columns} rows={rows} rowKey={(l) => l.id} />;
}
