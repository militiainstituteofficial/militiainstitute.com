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

export type Role = 'admin' | 'editor' | 'viewer' | 'none';
export const ROLE_LABELS: Record<Role, string> = { admin: 'Admin', editor: 'Editor', viewer: 'Viewer', none: 'No access' };

/** Sections an editor can be allotted. Keep in step with the admins_sections_check constraint (supabase/admin_sections.sql, gallery.sql). */
export const SECTIONS = { applications: 'Applications', blog: 'Blog', events: 'Events', gallery: 'Gallery', 'site-banners': 'Site banners', testimonials: 'Testimonials' } as const;
export type Section = keyof typeof SECTIONS;
export const SECTION_KEYS = Object.keys(SECTIONS) as Section[];

/** Upload caps, checked on the client before upload and again in the server actions. */
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const MAX_AVATAR_BYTES = 512 * 1024;
