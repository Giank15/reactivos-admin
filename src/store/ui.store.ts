import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UiState {
    sidebarOpen: boolean;
    sidebarCollapsed: boolean;
    sessionPromptOpen: boolean;
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
    toggleCollapse: () => void;
    setSessionPromptOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>()(
    persist(
        (set) => ({
            sidebarOpen: false,
            sidebarCollapsed: false,
            sessionPromptOpen: false,
            toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
            setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
            toggleCollapse: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
            setSessionPromptOpen: (sessionPromptOpen) => set({ sessionPromptOpen }),
        }),
        {
            name: 'elitebem-ui-storage', // name of the item in the storage (must be unique)
            partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }), // only persist sidebarCollapsed
        }
    )
);
