'use client';

import Checkbox from '@/app/admin/(panel)/_components/ui/Checkbox';
import { SECTIONS, type Section } from '@/app/admin/(panel)/_data/constants';

/** Checkboxes for the sections an editor may change. Controlled by the parent. */
export default function SectionPicker({ value, onChange, disabled }: { value: string[]; onChange: (v: string[]) => void; disabled?: boolean }) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="sr-only">Sections this editor can change</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {(Object.keys(SECTIONS) as Section[]).map((s) => (
          <Checkbox
            key={s}
            checked={value.includes(s)}
            onChange={(on) => onChange(on ? [...value, s] : value.filter((v) => v !== s))}
            label={SECTIONS[s]}
          />
        ))}
      </div>
    </fieldset>
  );
}
