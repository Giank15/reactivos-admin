'use client';

import { useUiStore } from '@/store/ui.store';

export function useSidebar() {
    const { sidebarOpen, sidebarCollapsed, toggleSidebar, setSidebarOpen, toggleCollapse } = useUiStore();

    return {
        isOpen: sidebarOpen,
        isCollapsed: sidebarCollapsed,
        toggle: toggleSidebar,
        setOpen: setSidebarOpen,
        toggleCollapse,
    };
}
