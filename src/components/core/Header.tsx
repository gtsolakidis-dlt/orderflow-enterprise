'use client';

import { useUIStore } from '@/lib/store';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header() {
    const { theme, toggleTheme, compactMode, toggleCompactMode } = useUIStore();
    const notifications = useUIStore(state => state.notifications);
    const [isMounted, setIsMounted] = useState(false);

    const pathname = usePathname();

    // Map pathname to breadcrumbs dynamically
    const getBreadcrumbs = () => {
        if (!pathname) return [{ label: 'Dashboard' }];

        const pathSegments = pathname.split('/').filter(p => p !== '');

        if (pathSegments.length === 0) return [{ label: 'Operational Dashboard' }];

        const breadcrumbs = [];
        if (pathSegments[0] === 'dashboard') {
            breadcrumbs.push({ label: 'Operational Dashboard' });
        } else if (pathSegments[0] === 'orders') {
            breadcrumbs.push({ label: 'Order Search' });
            if (pathSegments[1]) {
                breadcrumbs.push({ label: pathSegments[1] }); // The Order ID
            }
        } else if (pathSegments[0] === 'active') {
            breadcrumbs.push({ label: 'Active Flows' });
        } else if (pathSegments[0] === 'analytics') {
            breadcrumbs.push({ label: 'Analytics' });
            if (pathSegments[1] === 'executive') breadcrumbs.push({ label: 'Executive View' });
            if (pathSegments[1] === 'explorer') breadcrumbs.push({ label: 'Technical Explorer' });
        }

        return breadcrumbs.length > 0 ? breadcrumbs : [{ label: 'Order Management' }];
    };

    const breadcrumbs = getBreadcrumbs();

    // Sync the dark class on mount from persisted state
    useEffect(() => {
        setIsMounted(true);
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    return (
        <header className="fixed top-0 left-[260px] right-0 z-30 h-16 bg-white/80 dark:bg-navy-900/80 backdrop-blur-xl border-b flex items-center justify-between px-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-400 dark:text-slate-500 font-medium tracking-wide">PPC Energy</span>
                {breadcrumbs.map((crumb, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                        <span className="text-slate-300 dark:text-slate-600">/</span>
                        <span className={`font-semibold ${idx === breadcrumbs.length - 1 ? 'text-navy-800 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>
                            {crumb.label}
                        </span>
                    </div>
                ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
                {/* Search Trigger */}
                <button
                    onClick={() => {
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        if (typeof window !== 'undefined' && (window as any).toggleCommandPalette) {
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            (window as any).toggleCommandPalette();
                        }
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-navy-800 text-slate-400 text-sm hover:bg-slate-200 dark:hover:bg-navy-700 hover:shadow-sm transition-all duration-200 min-w-[200px]"
                >
                    <span className="material-symbols-outlined text-[16px]">search</span>
                    <span>Quick search...</span>
                    <kbd className="ml-auto text-[10px] font-mono bg-white dark:bg-navy-700 px-1.5 py-0.5 rounded border border-slate-200 dark:border-navy-600 text-slate-400 flex items-center gap-0.5">
                        <span className="text-[12px]">⌘</span>K
                    </kbd>
                </button>

                {/* Compact Mode Toggle */}
                <button
                    onClick={toggleCompactMode}
                    className={`p-2 rounded-lg transition-all duration-200 ${compactMode ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-600 dark:hover:text-white'}`}
                    title={compactMode ? 'Disable Compact Mode' : 'Enable Compact Mode'}
                >
                    <span className="material-symbols-outlined text-[20px]">
                        compress
                    </span>
                </button>

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-600 dark:hover:text-white transition-all duration-200"
                    title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                    <span className="material-symbols-outlined text-[20px]">
                        {theme === 'dark' ? 'light_mode' : 'dark_mode'}
                    </span>
                </button>

                {/* Notifications Dropdown */}
                <div className="relative">
                    <button
                        onClick={() => document.getElementById('notification-dropdown')?.classList.toggle('hidden')}
                        onBlur={() => setTimeout(() => document.getElementById('notification-dropdown')?.classList.add('hidden'), 200)}
                        className="relative p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-600 dark:hover:text-white transition-all duration-200"
                    >
                        <span className="material-symbols-outlined text-[20px]">notifications</span>
                        {isMounted && notifications.filter(n => !n.read).length > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full animate-pulse-dot"></span>
                        )}
                    </button>

                    {/* Popover */}
                    <div
                        id="notification-dropdown"
                        onMouseDown={(e) => e.preventDefault()} // Prevent blur when interacting with dropdown
                        className="hidden absolute right-0 mt-2 w-80 bg-white dark:bg-navy-800 rounded-xl shadow-glass border border-slate-200 dark:border-navy-700 overflow-hidden origin-top-right transition-all duration-200 z-50 flex flex-col max-h-[400px]"
                    >
                        <div className="p-4 border-b border-slate-100 dark:border-navy-700 flex items-center justify-between bg-slate-50/50 dark:bg-navy-900/50">
                            <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                Notifications
                                {isMounted && notifications.filter(n => !n.read).length > 0 && (
                                    <span className="bg-accent/10 text-accent px-2 py-0.5 rounded-full text-[10px] font-bold">
                                        {notifications.filter(n => !n.read).length} new
                                    </span>
                                )}
                            </h3>
                            <button
                                onClick={() => useUIStore.getState().markAllNotificationsAsRead()}
                                className="text-[11px] text-primary-600 dark:text-primary-400 hover:text-primary-700 font-medium"
                            >
                                Mark all read
                            </button>
                        </div>

                        <div className="overflow-y-auto custom-scrollbar flex-1 bg-white dark:bg-navy-800">
                            {!isMounted || notifications.length === 0 ? (
                                <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                                    <span className="material-symbols-outlined text-[32px] opacity-50">notifications_paused</span>
                                    <p className="text-sm">You have no notifications</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-100 dark:divide-navy-700">
                                    <AnimatePresence initial={false}>
                                        {notifications.map(toast => {
                                            const isSuccess = toast.type === 'SUCCESS';
                                            const isFailed = toast.type === 'FAILED';

                                            return (
                                                <motion.div
                                                    layout
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                    key={toast.id}
                                                    className={`p-4 hover:bg-slate-50 dark:hover:bg-navy-700/50 transition-colors group relative overflow-hidden ${!toast.read ? 'bg-primary-50/30 dark:bg-primary-900/10' : ''}`}
                                                >
                                                    {!toast.read && <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary-500 rounded-r-full" />}

                                                    <div className="flex gap-3">
                                                        <div className={`mt-0.5 shrink-0 ${isSuccess ? 'text-emerald-500' : isFailed ? 'text-red-500' : 'text-blue-500'}`}>
                                                            <span className="material-symbols-outlined text-[16px]">
                                                                {isSuccess ? 'check_circle' : isFailed ? 'error' : 'info'}
                                                            </span>
                                                        </div>

                                                        <div className="flex-1 min-w-0 pr-6">
                                                            <h4 className="text-sm font-medium text-slate-900 dark:text-white flex items-center justify-between gap-2">
                                                                <span className="truncate">
                                                                    Order{' '}
                                                                    <Link
                                                                        href={`/orders/${toast.orderId}`}
                                                                        className="text-primary-600 dark:text-primary-400 hover:underline font-semibold"
                                                                        onClick={() => useUIStore.getState().markNotificationAsRead(toast.id)}
                                                                    >
                                                                        {toast.orderId}
                                                                    </Link>
                                                                </span>
                                                            </h4>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{toast.message}</p>
                                                            <div className="flex justify-between items-center mt-2">
                                                                <span className="text-[10px] text-slate-400">
                                                                    {new Date(toast.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                                <button
                                                                    onClick={() => useUIStore.getState().removeNotification(toast.id)}
                                                                    className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                    title="Remove notification"
                                                                >
                                                                    <span className="material-symbols-outlined text-[14px]">delete</span>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </AnimatePresence>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Environment Indicator */}
                <div className="badge-warning text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse-dot"></span>
                    STAGING
                </div>
            </div>
        </header>
    );
}
