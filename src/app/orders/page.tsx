'use client';

import { useState, useMemo } from 'react';
import { MOCK_ORDERS } from '@/lib/mock-data';
import Link from 'next/link';

function formatDate(iso: string): string {
    const d = new Date(iso);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const h = d.getUTCHours().toString().padStart(2, '0');
    const m = d.getUTCMinutes().toString().padStart(2, '0');
    return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${h}:${m}`;
}

const statusColors: Record<string, string> = {
    SUCCESS: 'badge-success',
    Completed: 'badge-success',
    FAILED: 'badge-error',
    Failed: 'badge-error',
    PENDING: 'badge-pending',
    Pending: 'badge-pending',
    ACTIVE: 'badge-info',
    'In Progress': 'badge-info',
    'In progress': 'badge-info', // Sometimes Excel cases it differently
    SKIPPED: 'badge-warning',
    TIMEOUT: 'badge-warning',
};

import { CustomSelect } from '@/components/core/CustomSelect';
export default function OrderSearchPage() {
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [podFilter, setPodFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [channelFilter, setChannelFilter] = useState('');
    const [selectedOrders, setSelectedOrders] = useState<string[]>([]);

    const filteredOrders = useMemo(() => {
        return MOCK_ORDERS.filter((order) => {
            const q = query.toLowerCase();
            const matchesQuery = !q || order.orderId.toLowerCase().includes(q) ||
                (order.sfOrderId && order.sfOrderId.toLowerCase().includes(q)) ||
                (order.externalRef && order.externalRef.toLowerCase().includes(q)) ||
                (order.customer && order.customer.toLowerCase().includes(q)) ||
                (order.pod && order.pod.toLowerCase().includes(q)) ||
                (order.planName && order.planName.toLowerCase().includes(q)) ||
                (order.orderType && order.orderType.toLowerCase().includes(q));

            let matchesStatus = !statusFilter;
            if (statusFilter) {
                if (statusFilter === 'In Progress' && ((order.status as string) === 'In Progress' || (order.status as string) === 'In progress')) {
                    matchesStatus = true;
                } else if ((order.status as string) === statusFilter) {
                    matchesStatus = true;
                }
            }

            const matchesPod = !podFilter || order.pod === podFilter;
            const matchesType = !typeFilter || order.orderType === typeFilter;
            const matchesChannel = !channelFilter || order.channel === channelFilter;
            return matchesQuery && matchesStatus && matchesPod && matchesType && matchesChannel;
        });
    }, [query, statusFilter, podFilter, typeFilter, channelFilter]);

    const uniquePods = Array.from(new Set(MOCK_ORDERS.map(o => o.pod)));
    const uniqueTypes = Array.from(new Set(MOCK_ORDERS.map(o => o.orderType)));
    const uniqueChannels = Array.from(new Set(MOCK_ORDERS.map(o => o.channel).filter(Boolean))) as string[];

    const toggleSelect = (id: string) => {
        setSelectedOrders(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const toggleAll = () => {
        setSelectedOrders(prev => prev.length === filteredOrders.length ? [] : filteredOrders.map(o => o.orderId));
    };

    const activeFilters = [
        statusFilter && { label: `Status: ${statusFilter}`, clear: () => setStatusFilter('') },
        podFilter && { label: `POD: ${podFilter}`, clear: () => setPodFilter('') },
        typeFilter && { label: `Type: ${typeFilter}`, clear: () => setTypeFilter('') },
        channelFilter && { label: `Channel: ${channelFilter}`, clear: () => setChannelFilter('') },
    ].filter(Boolean) as { label: string; clear: () => void }[];

    return (
        <div className="p-6 space-y-5 animate-fade-in">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Advanced Order Search</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Search across all orchestration transactions</p>
            </div>

            {/* Search Bar + Filters */}
            <div className="flex flex-col lg:flex-row gap-3">
                <div className="flex-1 relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="material-symbols-outlined text-slate-400 group-focus-within:text-primary transition-colors text-[20px]">search</span>
                    </div>
                    <input
                        className="input-field pl-10 py-3"
                        placeholder="Search by Order ID, Customer Name, or Reference..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <CustomSelect
                    value={statusFilter}
                    onChange={setStatusFilter}
                    placeholder="All Statuses"
                    options={[
                        { label: 'Completed', value: 'Completed' },
                        { label: 'Failed', value: 'Failed' },
                        { label: 'In Progress', value: 'In Progress' },
                        { label: 'Pending', value: 'Pending' }
                    ]}
                />
                <CustomSelect
                    value={podFilter}
                    onChange={setPodFilter}
                    placeholder="All PODs"
                    options={uniquePods.map(p => ({ label: p, value: p }))}
                />
                <CustomSelect
                    value={typeFilter}
                    onChange={setTypeFilter}
                    placeholder="All Types"
                    options={uniqueTypes.map(t => ({ label: t, value: t }))}
                />
                <CustomSelect
                    value={channelFilter}
                    onChange={setChannelFilter}
                    placeholder="All Channels"
                    options={uniqueChannels.map(c => ({ label: c, value: c }))}
                />
                <button className="btn-primary py-3">Search</button>
            </div>

            {/* Active Filters & Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    {activeFilters.length > 0 && (
                        <>
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Active Filters:</span>
                            {activeFilters.map((f) => (
                                <span key={f.label} className="inline-flex items-center gap-1 rounded-md bg-primary-50 dark:bg-primary-900/20 px-2 py-1 text-xs font-medium text-primary-700 dark:text-primary-400 ring-1 ring-inset ring-primary-200 dark:ring-primary-800">
                                    {f.label}
                                    <button onClick={f.clear} className="hover:bg-primary-200 dark:hover:bg-primary-800 rounded-sm p-0.5 transition-colors">
                                        <span className="material-symbols-outlined text-[12px]">close</span>
                                    </button>
                                </span>
                            ))}
                            <button onClick={() => { setStatusFilter(''); setPodFilter(''); setTypeFilter(''); setChannelFilter(''); }} className="text-xs text-slate-400 hover:text-slate-600 underline ml-1">Clear All</button>
                        </>
                    )}
                </div>
                {selectedOrders.length > 0 && (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">{selectedOrders.length} selected</span>
                        <div className="flex rounded-md shadow-sm">
                            <button className="btn-secondary rounded-r-none text-xs py-1.5">
                                <span className="material-symbols-outlined text-[14px]">download</span>Export
                            </button>
                            <button className="btn-secondary rounded-none border-l-0 text-xs py-1.5">
                                <span className="material-symbols-outlined text-[14px]">replay</span>Retry
                            </button>
                            <button className="btn-secondary rounded-l-none border-l-0 text-xs py-1.5">
                                <span className="material-symbols-outlined text-[14px]">refresh</span>Refresh
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Results Count */}
            <p className="text-xs text-slate-400">{filteredOrders.length} orders found</p>

            {/* Table */}
            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-surface-dark-secondary border-b">
                            <tr>
                                <th className="w-12 px-4 py-3">
                                    <div className="relative flex items-center justify-center">
                                        <input type="checkbox" className="w-4 h-4 appearance-none rounded border border-slate-300 dark:border-navy-600 bg-white dark:bg-navy-800 checked:bg-primary border-primary-500 hover:ring-2 hover:ring-primary-500/20 focus:outline-none focus:ring-2 focus:ring-primary-500/30 transition-all cursor-pointer peer" checked={selectedOrders.length === filteredOrders.length && filteredOrders.length > 0} onChange={toggleAll} />
                                        <span className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 translate-y-[0.5px]"><path d="M5 12l5 5l10 -10"></path></svg>
                                        </span>
                                    </div>
                                </th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Order ID</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Customer</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">POD</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Type</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">SF Order No.</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">MW Order ID</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Progress</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Created</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-surface-dark-border">
                            {filteredOrders.map((order) => (
                                <tr key={order.orderId} className={`group hover:bg-slate-50 dark:hover:bg-surface-dark-secondary hover:shadow-sm hover:-translate-y-[1px] transition-all duration-200 ${selectedOrders.includes(order.orderId) ? 'bg-primary-50/50 dark:bg-primary-900/10 shadow-[inset_2px_0_0_0_#0ea5e9] dark:shadow-[inset_2px_0_0_0_#38bdf8]' : ''}`}>
                                    <td className="px-4 py-3">
                                        <div className="relative flex items-center justify-center">
                                            <input type="checkbox" className="w-4 h-4 appearance-none rounded border border-slate-300 dark:border-navy-600 bg-white dark:bg-navy-800 checked:bg-primary-500 checked:border-primary-500 hover:ring-2 hover:ring-primary-500/20 focus:outline-none focus:ring-2 focus:ring-primary-500/30 transition-all cursor-pointer peer" checked={selectedOrders.includes(order.orderId)} onChange={() => toggleSelect(order.orderId)} />
                                            <span className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 translate-y-[0.5px]"><path d="M5 12l5 5l10 -10"></path></svg>
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link href={`/orders/${order.orderId}`} className="font-mono text-xs text-primary-600 dark:text-primary-400 font-medium hover:underline">{order.orderId}</Link>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="text-xs font-medium text-slate-700 dark:text-slate-200">{order.customer || '—'}</div>
                                        {order.channel && <div className="text-[10px] text-slate-400 mt-0.5">{order.channel}</div>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`badge ${statusColors[order.status] || 'badge-pending'}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${['FAILED', 'Failed'].includes(order.status) ? 'bg-red-500' : ['SUCCESS', 'Completed'].includes(order.status) ? 'bg-emerald-500' : ['ACTIVE', 'In Progress', 'In progress'].includes(order.status) ? 'bg-indigo-500 animate-pulse-dot' : 'bg-violet-500'}`}></span>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500">{order.pod}</td>
                                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{order.orderType}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 font-mono">{order.sfOrderId || '—'}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 font-mono">{order.mwOrderId || '—'}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 bg-slate-100 dark:bg-surface-dark-tertiary rounded-full h-1.5">
                                                <div className={`h-1.5 rounded-full ${order.status === 'FAILED' ? 'bg-red-400' : order.status === 'SUCCESS' ? 'bg-emerald-400' : 'bg-primary-400'}`} style={{ width: `${(order.currentStep! / order.totalSteps) * 100}%` }}></div>
                                            </div>
                                            <span className="text-[10px] text-slate-400 font-mono">{order.currentStep}/{order.totalSteps}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-400">{formatDate(order.createdAt)}</td>
                                    <td className="px-4 py-3 text-right">
                                        <Link href={`/orders/${order.orderId}`} className="text-slate-400 hover:text-primary-600 dark:hover:text-white transition-colors">
                                            <span className="material-symbols-outlined text-[18px]">visibility</span>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
