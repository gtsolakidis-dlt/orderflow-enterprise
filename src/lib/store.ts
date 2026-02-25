// Global UI Store — zustand
// Manages theme, sidebar state, and selected order context

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Order, SearchFilters } from '@/types';

export interface NotificationItem {
    id: string;
    type: 'SUCCESS' | 'FAILED' | 'INFO';
    title: string;
    message: string;
    orderId?: string;
    system?: string;
    timestamp: string;
    read: boolean;
}

interface UIState {
    // Theme
    theme: 'light' | 'dark';
    toggleTheme: () => void;

    // Layout Mode (Phase 10)
    compactMode: boolean;
    toggleCompactMode: () => void;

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

    // Notifications
    notifications: NotificationItem[];
    addNotification: (notification: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => void;
    markNotificationAsRead: (id: string) => void;
    markAllNotificationsAsRead: () => void;
    removeNotification: (id: string) => void;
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

            // Layout Mode
            compactMode: false,
            toggleCompactMode: () => set((state) => ({ compactMode: !state.compactMode })),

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

            // Notifications
            notifications: [],
            addNotification: (notification) =>
                set((state) => {
                    const id = Math.random().toString(36).substring(2, 9);
                    const newNotif: NotificationItem = {
                        ...notification,
                        id,
                        timestamp: new Date().toISOString(),
                        read: false,
                    };
                    // Keep the latest 50 notifications max to avoid bloat
                    const updated = [newNotif, ...state.notifications].slice(0, 50);
                    return { notifications: updated };
                }),
            markNotificationAsRead: (id) =>
                set((state) => ({
                    notifications: state.notifications.map((n) =>
                        n.id === id ? { ...n, read: true } : n
                    ),
                })),
            markAllNotificationsAsRead: () =>
                set((state) => ({
                    notifications: state.notifications.map((n) => ({ ...n, read: true })),
                })),
            removeNotification: (id) =>
                set((state) => ({
                    notifications: state.notifications.filter((n) => n.id !== id),
                })),
        }),
        {
            name: 'orderflow-ui-store',
            partialize: (state) => ({
                theme: state.theme,
                sidebarCollapsed: state.sidebarCollapsed,
                notifications: state.notifications // Persist notifications to local storage
            }),
        }
    )
);
