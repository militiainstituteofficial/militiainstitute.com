import { courses } from '@/app/courses/data';

// Shared by the public form, its server action and the admin lead editor (plain module, not 'use server').
export const DISTRICTS = ['Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki', 'Ernakulam', 'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'];

export const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');

export type LeadFields = { kind: 'application' | 'enquiry'; name: string; phone: string; course: string; district: string; town: string; message: string };

/** Normalises raw input and applies the public form's rules. Errors are fixed strings, never echoing input. */
/** `allowCourse`: a lead's stored course, still accepted when it has since left the course list (admin edits only). */
export function validateLead(raw: Record<string, unknown>, allowCourse?: string) {
  const kind = raw.kind === 'enquiry' ? 'enquiry' : 'application';
  let phone = String(raw.phone ?? '').replace(/\D/g, '');
  if (phone.length === 12 && phone.startsWith('91')) phone = phone.slice(2);
  else if (phone.length === 11 && phone.startsWith('0')) phone = phone.slice(1);
  const values: LeadFields = {
    kind,
    name: clean(raw.name, 80),
    phone,
    course: clean(raw.course, 80),
    district: clean(raw.district, 40),
    town: clean(raw.town, 60),
    message: kind === 'enquiry' ? String(raw.message ?? '').trim().slice(0, 1000) : '',
  };

  const errors: Record<string, string> = {};
  if (values.name.length < 2) errors.name = 'Enter your name.';
  if (!/^[6-9][0-9]{9}$/.test(phone)) errors.phone = 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.';
  if (values.course !== allowCourse && !courses.some((c) => c.name === values.course)) errors.course = 'Choose a course.';
  if (!DISTRICTS.includes(values.district)) errors.district = 'Choose your district.';
  if (values.town.length < 2) errors.town = 'Enter your town or place.';
  if (kind === 'enquiry' && values.message.length < 2) errors.message = 'Write a short message.';
  return { values, errors };
}
