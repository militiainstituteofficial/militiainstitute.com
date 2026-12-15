'use client';

import { SECTIONS, type Section } from '@/app/admin/(panel)/_data/constants';

/** Checkboxes for the sections an editor may change. Controlled by the parent. */
export default function SectionPicker({ value, onChange, disabled }: { value: string[]; onChange: (v: string[]) => void; disabled?: boolean }) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="sr-only">Sections this editor can change</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {(Object.keys(SECTIONS) as Section[]).map((s) => (
          <label key={s} className="flex min-h-[44px] items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={value.includes(s)}
              onChange={(e) => onChange(e.target.checked ? [...value, s] : value.filter((v) => v !== s))}
              className="size-4"
            />
            {SECTIONS[s]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
