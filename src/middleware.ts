import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostname = request.headers.get('host') || '';

  // Define allowed subdomains and their mapping paths
  // e.g. terminal.y3k.ai -> /terminal
  const subdomainPaths: Record<string, string> = {
    'terminal': '/terminal',
    'vault': '/vault',
    'nexus': '/web3',
    'treasury': '/treasury',
    'bank': '/bank',
    'hunt': '/hunt',
    'konnor': '/konnor',
    'kaci': '/kaci',
    'yoda': '/yoda',
  };

  // Get the subdomain from the hostname
  // Assumes format: subdomain.domain.com or subdomain.localhost:3000
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'xxxiii.io';
  const currentHost = hostname.replace(`.${rootDomain}`, '');
  const subdomain = currentHost.split('.')[0];

  // --- SECURITY GUARDS (Application Layer) ---
  
  // 1. Konnor: US-Only Enforcement (Defense in Depth)
  // Cloudflare handles the edge block, but this catches any bypass.
  if (subdomain === 'konnor') {
    const country = request.headers.get('x-geo-country');
    // Only enforce if header is present (prod)
    if (country && country !== 'US') {
      return new NextResponse('Access Denied: Konnor operates in US jurisdiction only.', { status: 403 });
    }
  }

  // 2. Terminal: Admin Guard
  // In production, this should validate a secure token or session
  if (subdomain === 'terminal') {
    // Placeholder: Ensure we aren't exposing terminal to open web without auth
    // const token = request.cookies.get('admin_session');
    // if (!token) return NextResponse.redirect(new URL('/login', request.url));
  }

  // --- END SECURITY GUARDS ---

  // If we are on a known subdomain, rewrite the URL to the corresponding path
  if (subdomainPaths[subdomain]) {
    // If the user is already at the path (e.g. terminal.y3k.ai/terminal), don't rewrite again to avoid loops
    // But usually we want terminal.y3k.ai/ to show /terminal content
    
    // We rewrite the path to the internal route
    // e.g. request to terminal.y3k.ai/some-action -> /terminal/some-action
    const newPath = `${subdomainPaths[subdomain]}${url.pathname}`;
    
    // Only rewrite if we aren't already on that path (to prevent infinite loops if logic is complex)
    // For simple rewriting:
    if (!url.pathname.startsWith(subdomainPaths[subdomain])) {
        return NextResponse.rewrite(new URL(newPath, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
