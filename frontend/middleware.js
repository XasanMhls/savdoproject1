import { NextResponse } from 'next/server';

const PROTECTED_ROUTES = ['/dashboard', '/products', '/sales', '/reports', '/settings'];

export function middleware(req) {
  const token = req.cookies.get('savdo_token')?.value;
  const { pathname } = req.nextUrl;

  const isProtected = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));

  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if ((pathname === '/login' || pathname === '/verify') && token) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/products/:path*', '/sales/:path*', '/reports/:path*', '/settings/:path*', '/login', '/verify']
};
