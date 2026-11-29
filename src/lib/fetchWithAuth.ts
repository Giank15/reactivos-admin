import { config } from '@/config/env';
import { AuthUser } from '@/types/user.types';

/**
 * Centralized fetch wrapper with automatic token refresh on 401.
 *
 * How it works:
 * 1. Makes the API request with `credentials: 'include'` (sends cookies).
 * 2. If the response is 401, tries to refresh the access token via POST /auth/refresh.
 * 3. If the refresh succeeds, retries the original request once.
 * 4. If the refresh also fails (no refresh_token or expired), redirects to /login.
 *
 * A deduplication mechanism ensures that if multiple requests fail simultaneously,
 * only ONE refresh call is made; all others wait for its result.
 */

let refreshPromise: Promise<{ success: boolean; user?: any }> | null = null;

export async function tryRefreshToken(): Promise<{ success: boolean; user?: AuthUser }> {
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async () => {
        try {
            const res = await fetch(`${config.apiUrl}/auth/refresh`, {
                method: 'POST',
                credentials: 'include',
            });
            if (res.ok) {
                const result = await res.json();
                const user = result.data?.user || result.user;
                return { success: true, user };
            }
            return { success: false };
        } catch {
            return { success: false };
        } finally {
            refreshPromise = null;
        }
    })();

    return refreshPromise;
}

/**
 * Drop-in replacement for `fetch()` that automatically handles token refresh.
 * All service methods should use this instead of bare `fetch()`.
 */
export async function fetchWithAuth(
    url: string,
    options: RequestInit = {},
): Promise<Response> {
    // Always include credentials (cookies)
    const opts: RequestInit = { ...options, credentials: 'include' };

    let res = await fetch(url, opts);

    // If 401, try to refresh and retry once
    if (res.status === 401) {
        const { success } = await tryRefreshToken();
        if (success) {
            // Retry original request with the new access_token cookie
            res = await fetch(url, opts);
        } else {
            // Refresh failed — session is truly expired
            if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
                window.location.href = '/login';
            }
        }
    }

    return res;
}
