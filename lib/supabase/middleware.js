import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xyz-dummy-project.supabase.co';
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy_anon_key_for_development';

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthRoute = request.nextUrl.pathname.startsWith('/admin/login') ||
                      request.nextUrl.pathname.startsWith('/admin/forgot-password') ||
                      request.nextUrl.pathname.startsWith('/backoffice');

  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');

  // Allow bypass for local demo session
  const isDemoSession = request.cookies.get('admin_demo_session')?.value === 'true';

  // Unauthenticated user trying to access /admin/* -> redirect to secret /backoffice
  if (isAdminRoute && !isAuthRoute && !user && !isDemoSession) {
    const url = request.nextUrl.clone();
    url.pathname = '/backoffice';
    return NextResponse.redirect(url);
  }

  // Already authenticated user visiting /backoffice or /admin/login -> redirect to dashboard
  if (isAuthRoute && (user || isDemoSession)) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/dashboard';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
