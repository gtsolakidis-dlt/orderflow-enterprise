// Global UI Store — zustand
// Manages theme, sidebar state, and selected order context

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Order, SearchFilters } from '@/types';

interface UIState {
    // Theme
    theme: 'light' | 'dark';
    toggleTheme: () => void;

    // Sidebar
    sidebarCollapsed: boolean;
    toggleSidebar: () => void;

    // Selected order (for cross-component communication)
    selectedOrder: Order | null;
    setSelectedOrder: (order: Order | null) => void;

    // Search filters (persisted state)
    searchFilters: SearchFilters;
    setSearchFilters: (filters: Partial<SearchFilters>) => void;
    clearFilters: () => void;
}

const defaultFilters: SearchFilters = {
    query: '',
};

export const useUIStore = create<UIState>()(
    persist(
        (set) => ({
            // Theme
            theme: 'light',
            toggleTheme: () =>
                set((state) => {
                    const next = state.theme === 'light' ? 'dark' : 'light';
                    if (typeof document !== 'undefined') {
                        document.documentElement.classList.toggle('dark', next === 'dark');
                    }
                    return { theme: next };
                }),

            // Sidebar
            sidebarCollapsed: false,
            toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

            // Selected Order
            selectedOrder: null,
            setSelectedOrder: (order) => set({ selectedOrder: order }),

            // Search Filters
            searchFilters: defaultFilters,
            setSearchFilters: (filters) =>
                set((state) => ({
                    searchFilters: { ...state.searchFilters, ...filters },
                })),
            clearFilters: () => set({ searchFilters: defaultFilters }),
        }),
        {
            name: 'orderflow-ui-store',
            partialize: (state) => ({ theme: state.theme, sidebarCollapsed: state.sidebarCollapsed }),
        }
    )
);
