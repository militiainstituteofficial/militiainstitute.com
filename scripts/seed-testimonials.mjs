// node --env-file=.env.local scripts/seed-testimonials.mjs
// Sample testimonials for trying out the admin list. They go in unpublished: invented quotes must not
// show on the public site as real reviews. Re-running skips names that already exist.
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set.');
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const ROLE = 'Sample, replace before publishing';
const samples = [
  { name: 'Arjun Nair', rating: 5, body: 'I joined with no repair experience. By the end of the diploma I was replacing displays and fixing charging faults on my own.' },
  { name: 'Fathima Rasheed', rating: 5, body: 'The practical sessions in the lab were the best part. Every week we worked on real phones, not just slides.' },
  { name: 'Vishnu Prasad', rating: 4, body: 'Clear teaching and patient trainers. The board-level repair module was hard but worth it.' },
  { name: 'Anjali Thomas', rating: 5, body: 'The placement support helped me get a job at a service centre in Kochi soon after finishing the course.' },
  { name: 'Rahul Krishnan', rating: 5, body: 'I now run my own small repair shop. The business tips in the Master Diploma were a bonus I did not expect.' },
  { name: 'Sneha Joseph', rating: 4, body: 'Good tools, small batches and teachers who answer every question. I would recommend it to anyone starting out.' },
];

const { data: existing, error: readErr } = await db.from('testimonials').select('name, position');
if (readErr) throw new Error(`Read failed: ${readErr.message}`);
const have = new Set(existing.map((r) => r.name));
let pos = Math.max(-1, ...existing.map((r) => r.position)) + 1;
const rows = samples.filter((s) => !have.has(s.name)).map((s) => ({ ...s, role: ROLE, featured: false, published: false, position: pos++ }));
if (!rows.length) { console.log('Nothing to add.'); process.exit(0); }

const { error } = await db.from('testimonials').insert(rows);
if (error) throw new Error(`Insert failed: ${error.message}`);
console.log(`Added ${rows.length} unpublished sample testimonials.`);
