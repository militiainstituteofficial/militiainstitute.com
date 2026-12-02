// Kept dependency-free so client components (the admin event form) can import it.
export type EventType = 'Workshop' | 'Seminar' | 'Admission day';
export const EVENT_TYPES: EventType[] = ['Workshop', 'Seminar', 'Admission day'];
