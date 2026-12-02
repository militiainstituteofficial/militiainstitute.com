'use client';

import { createContext, useContext } from 'react';
import type { Role } from '@/app/admin/(panel)/_data/constants';

/** Roles that can reach the panel ("none" is turned away before render). */
export type AdminRole = Exclude<Role, 'none'>;

export const RoleCtx = createContext<AdminRole | null>(null);

/** Current admin's role; viewers must get read-only UI. */
export function useRole() {
  const r = useContext(RoleCtx);
  if (!r) throw new Error('AdminNavProvider missing');
  return r;
}
