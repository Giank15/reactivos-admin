import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const PUBLIC_PATHS = ['/login', '/api/auth'];

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Allow public paths
    if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
        return NextResponse.next();
    }

    // Allow static files and api routes
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/favicon') ||
        pathname.includes('.')
    ) {
        return NextResponse.next();
    }

    const accessToken = request.cookies.get('access_token')?.value;
    const refreshToken = request.cookies.get('refresh_token')?.value;

    // If no tokens at all, redirect to login
    if (!accessToken && !refreshToken) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // If there is an access token, try to verify it
    if (accessToken) {
        try {
            const secretValue = process.env.JWT_ACCESS_SECRET;
            if (!secretValue) {
                // En middleware, lanzar es la mejor forma de que el deploy falle visiblemente.
                throw new Error('JWT_ACCESS_SECRET is not configured');
            }
            const secret = new TextEncoder().encode(secretValue);
            await jwtVerify(accessToken, secret);
            return NextResponse.next();
        } catch {
            // Access token expired/invalid. 
            // If we have a refresh token, let the client-side handle the refresh.
            if (refreshToken) {
                return NextResponse.next();
            }

            // Otherwise, redirect to login
            const response = NextResponse.redirect(new URL('/login', request.url));
            response.cookies.delete('access_token');
            return response;
        }
    }

    // If we only have a refresh token (no access token), let the client refresh it
    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
