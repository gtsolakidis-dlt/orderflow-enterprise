'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import { MOCK_ORDERS } from '@/lib/mock-data';

export function CommandPalette() {
    const router = useRouter();
    const [open, setOpen] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState('');

    // Toggle the menu when ⌘K is pressed
    React.useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((open) => !open);
            }
        };

        document.addEventListener('keydown', down);
        return () => document.removeEventListener('keydown', down);
    }, []);

    // Expose open state to window for the Header search button to trigger
    React.useEffect(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).toggleCommandPalette = () => setOpen(true);
    }, []);

    // Memoize the filtered orders based on deep search (OrderId, POD, Plan, Customer, Type)
    const filteredResults = React.useMemo(() => {
        if (!searchQuery) return [];

        const lowerQuery = searchQuery.toLowerCase();
        return MOCK_ORDERS.filter(order => {
            const matchesId = order.orderId.toLowerCase().includes(lowerQuery);
            const matchesPod = order.pod.toLowerCase().includes(lowerQuery);
            const matchesPlan = order.planName.toLowerCase().includes(lowerQuery);
            const matchesType = order.orderType.toLowerCase().includes(lowerQuery);
            const matchesCustomer = order.customer?.toLowerCase().includes(lowerQuery) || false;

            return matchesId || matchesPod || matchesPlan || matchesType || matchesCustomer;
        }).slice(0, 8); // Limit to top 8 results for performance/viewability
    }, [searchQuery]);

    const handleSelect = (orderId: string) => {
        setOpen(false);
        setSearchQuery('');
        router.push(`/orders/${orderId}`);
    };

    return (
        <Command.Dialog
            open={open}
            onOpenChange={setOpen}
            label="Global Command Menu"
            className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4 sm:px-0"
        >
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[-1]" onClick={() => setOpen(false)} />

            <div className="w-full max-w-2xl bg-white dark:bg-navy-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-navy-700 overflow-hidden transform-gpu">
                <Command
                    label="Command Menu"
                    className="flex flex-col h-full"
                    shouldFilter={false} // We handle filtering manually above
                >
                    <div className="flex items-center px-4 py-3 border-b border-slate-100 dark:border-navy-700/50">
                        <span className="material-symbols-outlined text-slate-400 mr-3 text-[20px]">search</span>
                        <Command.Input
                            value={searchQuery}
                            onValueChange={setSearchQuery}
                            placeholder="Search by Order ID, POD, Customer, or Plan Name..."
                            className="flex-1 bg-transparent border-none outline-none text-slate-900 dark:text-white placeholder:text-slate-400 text-[15px] font-medium"
                        />
                        <button
                            onClick={() => setOpen(false)}
                            className="p-1 rounded bg-slate-100 dark:bg-navy-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                            <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                    </div>

                    <Command.List className="max-h-[350px] overflow-y-auto custom-scrollbar p-2">
                        <Command.Empty className="py-12 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
                            <span className="material-symbols-outlined text-[32px] opacity-30">search_off</span>
                            No results found for &quot;{searchQuery}&quot;
                        </Command.Empty>

                        {filteredResults.length > 0 && (
                            <Command.Group heading="Orders & Flows" className="text-xs font-semibold text-slate-400 px-2 py-1.5 uppercase tracking-wider">
                                {filteredResults.map((order) => (
                                    <Command.Item
                                        key={order.orderId}
                                        value={order.orderId}
                                        onSelect={handleSelect}
                                        className="flex items-center gap-3 px-3 py-3 mt-1 rounded-xl cursor-pointer aria-selected:bg-primary-50 dark:aria-selected:bg-primary-900/20 aria-selected:text-primary-700 dark:aria-selected:text-primary-300 transition-colors"
                                    >
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 dark:bg-navy-800 ${order.status === 'SUCCESS' ? 'text-emerald-500' :
                                            order.status === 'FAILED' ? 'text-red-500' :
                                                ['ACTIVE', 'In Progress', 'In progress'].includes(order.status as string) ? 'text-indigo-500' :
                                                    'text-slate-400'
                                            }`}>
                                            <span className="material-symbols-outlined text-[18px]">
                                                {order.status === 'SUCCESS' ? 'check_circle' :
                                                    order.status === 'FAILED' ? 'error' :
                                                        ['ACTIVE', 'In Progress', 'In progress'].includes(order.status as string) ? 'sync' : 'pending'}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <h4 className="text-sm font-semibold truncate text-slate-900 dark:text-white group-aria-selected:text-primary-700 dark:group-aria-selected:text-primary-300">
                                                    {order.planName}
                                                </h4>
                                                <span className="font-mono text-xs text-slate-400">{order.orderId}</span>
                                            </div>
                                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                                                <span>{order.orderType}</span>
                                                <span>&bull;</span>
                                                <span className="truncate">POD: {order.pod}</span>
                                                {order.customer && (
                                                    <>
                                                        <span>&bull;</span>
                                                        <span className="truncate text-slate-600 dark:text-slate-400">{order.customer}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </Command.Item>
                                ))}
                            </Command.Group>
                        )}
                    </Command.List>
                </Command>
            </div>
        </Command.Dialog>
    );
}
