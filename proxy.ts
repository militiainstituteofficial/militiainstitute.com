import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // Verifies the JWT and refreshes the session cookies.
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims;
  const onLogin = request.nextUrl.pathname === '/admin/login';

  // Signed in but not allow-listed: the panel layout sends them here. Server Components can't clear
  // cookies, so sign out here, otherwise login -> /admin -> login loops.
  if (signedIn && onLogin && request.nextUrl.searchParams.has('denied')) {
    await supabase.auth.signOut();
    return response;
  }

  if (signedIn !== onLogin) return response; // signed in off /login, or guest on /login
  const url = request.nextUrl.clone();
  url.pathname = signedIn ? '/admin' : '/admin/login';
  url.search = '';
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
  return redirect;
}

export const config = { matcher: ['/admin/:path*'] };
