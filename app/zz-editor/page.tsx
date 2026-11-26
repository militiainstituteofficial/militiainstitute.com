import PostEditor from '@/app/admin/(panel)/blog/_components/PostEditor';
export default function Page() {
  return <main className="mx-auto max-w-[1320px] bg-lab p-4 sm:p-6 lg:p-8"><PostEditor post={{ slug: 'demo', title: 'Demo post', seo_title: null, description: 'Short text for the search preview.', date: '2026-11-20T00:00:00+05:30', author: 'Team', category: 'Careers', cover_image: 'https://www.militiainstitute.com/images/1722684281.jpg', cover_alt: 'Lab', content: '## Hello\n\nSome **body** and a [link](/courses).\n\n- one\n- two', status: 'published' }} /></main>;
}
