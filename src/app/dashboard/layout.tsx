'use client';

import { useSessionWatcher } from '@/hooks/useSessionWatcher';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { MobileSidebar } from '@/components/dashboard/MobileSidebar';
import { Header } from '@/components/dashboard/Header';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { useUiStore } from '@/store/ui.store';
import styles from '@/styles/DashboardLayout.module.css';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    useSessionWatcher();
    const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);

    return (
        <ProtectedRoute>
            <div className={styles.wrapper}>
                <Sidebar />
                <MobileSidebar />
                <div
                    className={`${styles.main} ${sidebarCollapsed ? styles.collapsed : ''}`}
                >
                    <Header />
                    <main className={styles.content}>{children}</main>
                </div>
            </div>
        </ProtectedRoute>
    );
}
