import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import { AuthProvider } from '@/providers/AuthProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { I18nProvider } from '@/providers/I18nProvider';
import { CookieProvider } from '@/providers/CookieProvider';
import { ReactQueryProvider } from '@/providers/ReactQueryProvider';
import { CookieConsent } from '@/components/cookies/CookieConsent';
import { SessionExpiryModal } from '@/components/auth/SessionExpiryModal';
import { ClientOnly } from '@/components/ClientOnly';
import { ToastProvider } from '@/providers/ToastProvider';

// ... (Metadata and viewport)
export const metadata: Metadata = {
    title: 'Ktamaran Luxury - Panel',
    description: 'Panel de administración de Ktamaran Luxury',
    icons: {
        icon: '/logos/KTAMARAN-LOGO-BLANCO.png',
        apple: '/logos/KTAMARAN-LOGO-BLANCO.png',
    },
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    viewportFit: 'cover',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="es" suppressHydrationWarning>
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@300;400;500;600;700&display=swap" id="main-font-link" />
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme') || 'system';
                  var resolved = theme;
                  if (theme === 'system') {
                    resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.setAttribute('data-theme', resolved);
                  var locale = localStorage.getItem('locale');
                  if (locale) document.documentElement.lang = locale;
                } catch(e) {}
              })();
            `,
                    }}
                />
            </head>
            <body>
                <ClientOnly>
                    <ReactQueryProvider>
                        <ThemeProvider>
                            <I18nProvider>
                                <CookieProvider>
                                    <AuthProvider>
                                        <ToastProvider>
                                            {children}
                                            <CookieConsent />
                                            <SessionExpiryModal />
                                        </ToastProvider>
                                    </AuthProvider>
                                </CookieProvider>
                            </I18nProvider>
                        </ThemeProvider>
                    </ReactQueryProvider>
                </ClientOnly>
            </body>
        </html>
    );
}
