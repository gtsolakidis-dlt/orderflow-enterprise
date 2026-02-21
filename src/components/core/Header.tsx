'use client';

import { useUIStore } from '@/lib/store';
import { useEffect } from 'react';

export default function Header() {
    const { theme, toggleTheme } = useUIStore();

    // Sync the dark class on mount from persisted state
    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    return (
        <header className="fixed top-0 left-[260px] right-0 z-30 h-16 bg-white/80 dark:bg-navy-900/80 backdrop-blur-xl border-b flex items-center justify-between px-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-400 dark:text-slate-500">PPC</span>
                <span className="text-slate-300 dark:text-slate-600">/</span>
                <span className="font-semibold text-navy-800 dark:text-white">Order Management</span>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
                {/* Search Trigger */}
                <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-navy-800 text-slate-400 text-sm hover:bg-slate-200 dark:hover:bg-navy-700 hover:shadow-sm transition-all duration-200 min-w-[200px]">
                    <span className="material-symbols-outlined text-[16px]">search</span>
                    <span>Quick search...</span>
                    <kbd className="ml-auto text-[10px] font-mono bg-white dark:bg-navy-700 px-1.5 py-0.5 rounded border text-slate-400">Ctrl+K</kbd>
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

                {/* Notifications */}
                <button className="relative p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-600 dark:hover:text-white transition-all duration-200">
                    <span className="material-symbols-outlined text-[20px]">notifications</span>
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full animate-pulse-dot"></span>
                </button>

                {/* Environment Indicator */}
                <div className="badge-warning text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse-dot"></span>
                    STAGING
                </div>
            </div>
        </header>
    );
}
