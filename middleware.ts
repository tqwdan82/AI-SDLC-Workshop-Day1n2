import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const session = request.cookies.get('qw_session')?.value;
  const pathname = request.nextUrl.pathname;

  const protectedRoute = pathname === '/' || pathname.startsWith('/calendar');
  if (protectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (pathname.startsWith('/login') && session) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/calendar/:path*', '/login']
};
