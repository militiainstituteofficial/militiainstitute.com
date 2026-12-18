'use client';

import { createContext, useContext } from 'react';
import type { Role, Section } from '@/app/admin/(panel)/_data/constants';

/** Roles that can reach the panel ("none" is turned away before render). */
export type AdminRole = Exclude<Role, 'none'>;

export const RoleCtx = createContext<{ role: AdminRole; sections: string[]; email: string } | null>(null);

export function useAccess() {
  const c = useContext(RoleCtx);
  if (!c) throw new Error('AdminNavProvider missing');
  return c;
}

/** UI hint only: admins, or editors allotted this section. The server actions enforce it. */
export function useCanEdit(section: Section) {
  const { role, sections } = useAccess();
  return role === 'admin' || (role === 'editor' && sections.includes(section));
}
