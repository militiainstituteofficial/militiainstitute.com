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
import Select from '@/app/admin/(panel)/_components/ui/Select';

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
    <Select
      aria-label={`Status for ${lead.name}`}
      value={value}
      disabled={!canEdit || pending}
      onChange={change}
      options={Object.entries(STATUS_LABELS).map(([k, label]) => ({ value: k, label }))}
      className={`min-h-[44px] w-full rounded-btn border border-line bg-lab pl-3 pr-2 text-sm sm:w-auto text-ink disabled:opacity-70 ${FOCUS}`}
    />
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
    <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:justify-end">
      <EditLead lead={lead} />
      <ConfirmDelete what={lead.kind === 'enquiry' ? 'enquiry' : 'application'} name={lead.name} note="Their details and notes will be removed. This can't be undone." onConfirm={remove} />
    </div>
  );
}

const columns: Column<Lead>[] = [
  { key: 'day', label: 'Date', mobile: 'meta', render: (l) => <span className="whitespace-nowrap tabular-nums">{l.day}</span> },
  {
    key: 'name',
    label: 'Name',
    mobile: 'primary',
    render: (l) => (
      <>
        <span className="block min-w-[7rem] break-words">{l.name}</span>
        <a href={`tel:+91${l.phone}`} className={`inline-flex min-h-[44px] items-center whitespace-nowrap text-sm font-medium tabular-nums text-blue hover:text-blue-deep sm:min-h-0 ${FOCUS}`}>{l.phone}</a>
      </>
    ),
  },
  {
    key: 'kind',
    label: 'Type / channel',
    mobile: 'meta',
    render: (l) => (
      <span className="flex flex-col items-start gap-1">
        <StatusTag tone={l.kind === 'application' ? 'accent' : 'neutral'}>{KIND_LABELS[l.kind] ?? l.kind}</StatusTag>
        <span className="text-xs font-normal text-body">{cap(l.channel)}</span>
      </span>
    ),
  },
  { key: 'course', label: 'Course', mobile: 'meta', render: (l) => <span className="block break-words sm:min-w-[8rem]">{l.course ?? '-'}</span> },
  { key: 'place', label: 'District / town', mobile: 'meta', render: (l) => <span className="block break-words sm:min-w-[7rem]">{l.place}</span> },
  // Keyed by status so a revalidated value (e.g. changed by another admin) resets the local state.
  { key: 'status', label: 'Status', mobile: 'meta', render: (l) => <StatusSelect key={l.status} lead={l} /> },
  {
    key: 'notes',
    label: 'Notes',
    mobile: 'meta',
    render: (l) => (l.notes ? <span title={l.notes} className="block break-words sm:max-w-[9rem] sm:truncate">{l.notes}</span> : '-'),
  },
];
const manageColumn: Column<Lead> = { key: 'manage', label: 'Manage', align: 'right', mobile: 'full', render: (l) => <Manage lead={l} /> };

export default function LeadsTable({ rows }: { rows: Lead[] }) {
  const isAdmin = useCanEdit('applications');
  return <DataTable caption="Applications and enquiries" columns={isAdmin ? [...columns, manageColumn] : columns} rows={rows} rowKey={(l) => l.id} />;
}
