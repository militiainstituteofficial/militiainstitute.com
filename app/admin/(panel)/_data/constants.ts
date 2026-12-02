// Plain values shared by server pages, actions and client components. Keep this file free of
// 'use client' / server-only imports: a value exported from a client module is a proxy on the server.

export const STATUS_LABELS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  visited: 'Visited',
  enrolled: 'Enrolled',
  not_interested: 'Not interested',
};
export const STATUSES = Object.keys(STATUS_LABELS);

export const CATEGORIES = ['Careers', 'Courses', 'Repair guides'] as const;

export type Role = 'admin' | 'viewer' | 'none';
export const ROLE_LABELS: Record<Role, string> = { admin: 'Admin', viewer: 'Viewer', none: 'No access' };

/** Upload caps, checked on the client before upload and again in the server actions. */
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const MAX_AVATAR_BYTES = 512 * 1024;
