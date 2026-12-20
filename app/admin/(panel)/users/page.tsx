import { adminClient } from '@/app/lib/supabase/admin';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import type { Role } from '@/app/admin/(panel)/_data/constants';
import { istDate } from '@/app/admin/(panel)/_data/range';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import AddUserForm from '@/app/admin/(panel)/users/_components/AddUserForm';
import UsersTable, { type UserRow } from '@/app/admin/(panel)/users/_components/UsersTable';

const USERS_CAP = 200;

export default async function UsersPage() {
  const me = await requireAdmin();
  if (!me) return <EmptyState art="lock" title="Only admins can manage users." hint="Ask an admin if you need access changed." />;
  if (!process.env.SUPABASE_SECRET_KEY)
    return <EmptyState art="lock" title="User management needs SUPABASE_SECRET_KEY on the server." hint="Add it to the server environment and restart." />;

  const db = adminClient();
  const [{ data: list, error }, { data: admins }] = await Promise.all([
    db.auth.admin.listUsers({ perPage: USERS_CAP }),
    db.from('admins').select('*'),
  ]);
  if (error) return <EmptyState art="error" title="Could not load users" hint="Reload the page to try again." />;

  const access = new Map((admins ?? []).map((a) => [a.user_id, a]));
  const capped = list.total > list.users.length;
  const rows: UserRow[] = list.users
    .map((u) => ({
      id: u.id,
      email: u.email ?? '(no email)',
      role: (access.get(u.id)?.role as Role | undefined) ?? 'none',
      sections: access.get(u.id)?.sections ?? [],
      lastSignIn: u.last_sign_in_at ? istDate(u.last_sign_in_at) : 'Never',
      created: istDate(u.created_at),
      isMe: u.id === me.userId,
    }))
    .sort((a, b) => a.email.localeCompare(b.email));

  return (
    <div className="space-y-5">
      <SectionCard id="add-user-title" title="Add a user" description="They can sign in right away with the password you set.">
        <AddUserForm />
      </SectionCard>
      <SectionCard id="users-title" title="Users" description={capped ? `Showing the first ${USERS_CAP} users.` : undefined}>
        <UsersTable rows={rows} />
      </SectionCard>
    </div>
  );
}
