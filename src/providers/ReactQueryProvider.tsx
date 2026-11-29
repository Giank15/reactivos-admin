'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, ReactNode } from 'react';

export function ReactQueryProvider({ children }: { children: ReactNode }) {
    // useState ensures that the QueryClient is only initialized once per session
    // and is not shared across users in SSR environments
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 60 * 1000, // Data remains fresh for 1 minute automatically
                        retry: 1, // Only retry 1 time if the network fails
                        refetchOnWindowFocus: false, // Don't over-fetch when switching browser tabs
                    },
                },
            }),
    );

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            {/* Devtools only show up in development mode */}
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    );
}
