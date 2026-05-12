import { NextResponse } from 'next/server';

export function proxy() {
  const response = NextResponse.next();
  
  // Security headers
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
  );
  
  return response;
}

export const config = {
  matcher: '/((?!api/seed|_next/static|_next/image|favicon.ico).*)',
};