import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth';

const protectedPaths = ['/dashboard', '/transaction', '/history'];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  if (protectedPaths.some(p => path.startsWith(p))) {
    const token = request.cookies.get('atm_token')?.value;
    
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    const isValid = await verifyToken(token);
    
    if (!isValid) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/transaction/:path*', '/history/:path*']
};