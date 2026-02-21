'use client';

import { useState, useMemo } from 'react';
import { MOCK_ORDERS } from '@/lib/mock-data';
import Link from 'next/link';
import { OrderStatus } from '@/types';

function formatDate(iso: string): string {
    const d = new Date(iso);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const h = d.getUTCHours().toString().padStart(2, '0');
    const m = d.getUTCMinutes().toString().padStart(2, '0');
    return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${h}:${m}`;
}

const statusColors: Record<string, string> = {
    SUCCESS: 'badge-success',
    FAILED: 'badge-error',
    PENDING: 'badge-pending',
    ACTIVE: 'badge-info',
    SKIPPED: 'badge-warning',
    TIMEOUT: 'badge-warning',
};

export default function OrderSearchPage() {
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
    const [podFilter, setPodFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [selectedOrders, setSelectedOrders] = useState<string[]>([]);

    const filteredOrders = useMemo(() => {
        return MOCK_ORDERS.filter((order) => {
            const q = query.toLowerCase();
            const matchesQuery = !q || order.orderId.toLowerCase().includes(q) ||
                order.sfOrderId.toLowerCase().includes(q) ||
                order.externalRef.toLowerCase().includes(q) ||
                (order.customer && order.customer.toLowerCase().includes(q));
            const matchesStatus = !statusFilter || order.status === statusFilter;
            const matchesPod = !podFilter || order.pod === podFilter;
            const matchesType = !typeFilter || order.orderType === typeFilter;
            return matchesQuery && matchesStatus && matchesPod && matchesType;
        });
    }, [query, statusFilter, podFilter, typeFilter]);

    const uniquePods = Array.from(new Set(MOCK_ORDERS.map(o => o.pod)));
    const uniqueTypes = Array.from(new Set(MOCK_ORDERS.map(o => o.orderType)));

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
                <select className="input-field py-3 w-auto min-w-[140px]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as OrderStatus | '')}>
                    <option value="">All Statuses</option>
                    <option value="SUCCESS">Success</option>
                    <option value="FAILED">Failed</option>
                    <option value="ACTIVE">Active</option>
                    <option value="PENDING">Pending</option>
                </select>
                <select className="input-field py-3 w-auto min-w-[140px]" value={podFilter} onChange={(e) => setPodFilter(e.target.value)}>
                    <option value="">All PODs</option>
                    {uniquePods.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <select className="input-field py-3 w-auto min-w-[140px]" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    <option value="">All Types</option>
                    {uniqueTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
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
                            <button onClick={() => { setStatusFilter(''); setPodFilter(''); setTypeFilter(''); }} className="text-xs text-slate-400 hover:text-slate-600 underline ml-1">Clear All</button>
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
                                    <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" checked={selectedOrders.length === filteredOrders.length && filteredOrders.length > 0} onChange={toggleAll} />
                                </th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Order ID</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Customer</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">POD</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Type</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Plan</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Progress</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Created</th>
                                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-surface-dark-border">
                            {filteredOrders.map((order) => (
                                <tr key={order.orderId} className={`group hover:bg-slate-50 dark:hover:bg-surface-dark-secondary transition-colors ${selectedOrders.includes(order.orderId) ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}>
                                    <td className="px-4 py-3">
                                        <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" checked={selectedOrders.includes(order.orderId)} onChange={() => toggleSelect(order.orderId)} />
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link href={`/orders/${order.orderId}`} className="font-mono text-xs text-primary-600 dark:text-primary-400 font-medium hover:underline">{order.orderId}</Link>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="text-xs font-medium text-slate-700 dark:text-slate-200">{order.customer || '—'}</div>
                                        {order.channel && <div className="text-[10px] text-slate-400 mt-0.5">{order.channel}</div>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`badge ${statusColors[order.status]}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${order.status === 'FAILED' ? 'bg-red-500' : order.status === 'SUCCESS' ? 'bg-emerald-500' : order.status === 'ACTIVE' ? 'bg-indigo-500 animate-pulse-dot' : 'bg-violet-500'}`}></span>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500">{order.pod}</td>
                                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{order.orderType}</td>
                                    <td className="px-4 py-3 text-xs text-slate-400">{order.planName}</td>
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
