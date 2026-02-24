'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';

const navItems = [
    {
        section: 'Overview',
        items: [
            { label: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
        ],
    },
    {
        section: 'Operations',
        items: [
            { label: 'Order Search', href: '/orders', icon: 'search', badge: '142' },
            { label: 'Active Flows', href: '/active', icon: 'sync' },
        ],
    },
    {
        section: 'Analytics',
        items: [
            { label: 'Executive View', href: '/analytics/executive', icon: 'bar_chart' },
            { label: 'Technical Explorer', href: '/analytics/explorer', icon: 'query_stats' },
        ],
    },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-[260px] flex flex-col bg-white dark:bg-navy-900 border-r shadow-sidebar overflow-hidden">
            {/* Logo */}
            <div className="flex items-center gap-3 px-5 h-16 border-b flex-shrink-0">
                <Image src="/ppc-logo.svg" alt="PPC Energy ΔΕΗ" width={36} height={36} className="flex-shrink-0" />
                <div>
                    <h1 className="text-sm font-bold text-navy-800 dark:text-white tracking-tight">PPC Energy</h1>
                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">OrderFlow</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3">
                {navItems.map((section) => (
                    <div key={section.section} className="mb-6">
                        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                            {section.section}
                        </p>
                        <ul className="space-y-0.5">
                            {section.items.map((item) => {
                                const isActive = pathname === item.href || pathname?.startsWith(item.href.split('?')[0] + '/');
                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
                        ${isActive
                                                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 shadow-sm'
                                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-navy-800 hover:text-slate-900 dark:hover:text-white'
                                                }`}
                                        >
                                            <span className={`material-symbols-outlined text-[20px] transition-colors ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
                                                {item.icon}
                                            </span>
                                            <span className="flex-1">{item.label}</span>
                                            {item.badge && (
                                                <span className="badge-error text-[10px] px-1.5 py-0.5 min-w-[20px] text-center">
                                                    {item.badge}
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            {/* Footer */}
            <div className="border-t p-4 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                        GT
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">G. Tsolakidis</p>
                        <p className="text-[10px] text-slate-400 truncate">L3 Admin</p>
                    </div>
                    <button className="text-slate-400 hover:text-primary-600 dark:hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-[18px]">settings</span>
                    </button>
                </div>
            </div>
        </aside>
    );
}
