'use client';

import { MOCK_DASHBOARD_METRICS, MOCK_ORDERS } from '@/lib/mock-data';
import Link from 'next/link';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell,
} from 'recharts';

// Deterministic formatters to avoid SSR hydration mismatches
function formatNumber(n: number): string {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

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
};

// Recharts custom tooltip
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) {
    if (!active || !payload) return null;
    return (
        <div className="bg-white dark:bg-navy-800 border rounded-lg shadow-glass p-3 text-xs">
            <p className="font-semibold text-slate-700 dark:text-white mb-1">{label}</p>
            {payload.map((entry, i) => (
                <p key={i} style={{ color: entry.color }} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ background: entry.color }}></span>
                    {entry.name}: <span className="font-bold">{entry.value}</span>
                </p>
            ))}
        </div>
    );
}

const CHART_COLORS = {
    success: '#10B981',
    failed: '#EF4444',
    pending: '#8B5CF6',
};

const BAR_COLORS = ['#0D8ECF', '#3BA8E8', '#6FC2F7', '#E8501E', '#F07A4E', '#FFA88A', '#A8DBFF'];

export default function DashboardPage() {
    const metrics = MOCK_DASHBOARD_METRICS;
    const recentOrders = MOCK_ORDERS.slice(0, 8);

    return (
        <div className="p-6 space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold gradient-text">Operational Dashboard</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Real-time orchestration monitoring &bull; PPC</p>
                </div>
                <div className="flex items-center gap-2">
                    <select className="input-field text-xs py-2 w-auto">
                        <option>Last 24 Hours</option>
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                    </select>
                    <button className="btn-secondary text-xs py-2">
                        <span className="material-symbols-outlined text-[16px]">refresh</span>
                        Refresh
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* Total Orders */}
                <div className="card p-5 group">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Orders</p>
                        <div className="w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                            <span className="material-symbols-outlined text-primary-600 text-[20px]">receipt_long</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{formatNumber(metrics.totalOrders)}</p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-medium flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">trending_up</span>
                        +12.5% from last month
                    </p>
                </div>

                {/* Success Rate */}
                <div className="card p-5 group">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Success Rate</p>
                        <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                            <span className="material-symbols-outlined text-emerald-500 text-[20px]">check_circle</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{metrics.successRate}%</p>
                    <div className="mt-2 w-full bg-slate-100 dark:bg-surface-dark-tertiary rounded-full h-1.5">
                        <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${metrics.successRate}%` }}></div>
                    </div>
                </div>

                {/* Failed Orders */}
                <div className="card p-5 border-accent-100 dark:border-accent-900/30 group">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Failed Orders</p>
                        <div className="w-9 h-9 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                            <span className="material-symbols-outlined text-red-500 text-[20px]">error</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{metrics.failedOrders}</p>
                    <p className="text-xs text-red-500 mt-1 font-medium flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">warning</span>
                        Requires attention
                    </p>
                </div>

                {/* Active Flows */}
                <div className="card p-5 group">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Flows</p>
                        <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                            <span className="material-symbols-outlined text-indigo-500 text-[20px]">sync</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{metrics.activeOrders}</p>
                    <p className="text-xs text-slate-400 mt-1">Avg. Resolution: {metrics.avgResolutionTime}</p>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 14-Day Trend Area Chart */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">14-Day Order Trend</h3>
                        <div className="flex items-center gap-3 text-[10px]">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Success</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Failed</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-violet-500"></span> Pending</span>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={metrics.dailyTrend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={CHART_COLORS.success} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={CHART_COLORS.success} stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={CHART_COLORS.failed} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={CHART_COLORS.failed} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(v) => v.slice(5)} />
                            <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                            <Tooltip content={<ChartTooltip />} />
                            <Area type="monotone" dataKey="success" name="Success" stroke={CHART_COLORS.success} fill="url(#colorSuccess)" strokeWidth={2} />
                            <Area type="monotone" dataKey="failed" name="Failed" stroke={CHART_COLORS.failed} fill="url(#colorFailed)" strokeWidth={2} />
                            <Area type="monotone" dataKey="pending" name="Pending" stroke={CHART_COLORS.pending} fill="none" strokeWidth={1.5} strokeDasharray="4 4" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Failures by Order Type — Bar Chart */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Failures by Order Type</h3>
                        <span className="text-xs text-slate-400">Last 24h</span>
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={metrics.failuresByType} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                            <XAxis dataKey="type" tick={{ fontSize: 9, fill: '#94a3b8' }} interval={0} angle={-25} textAnchor="end" height={50} />
                            <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                            <Tooltip content={<ChartTooltip />} />
                            <Bar dataKey="count" name="Failures" radius={[4, 4, 0, 0]}>
                                {metrics.failuresByType.map((_, i) => (
                                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Failures by System — Horizontal Bars */}
            <div className="card p-6">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Failures by Integration System</h3>
                    <span className="text-xs text-slate-400">Last 24h</span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {metrics.failuresBySystem.map((item, i) => {
                        const maxCount = Math.max(...metrics.failuresBySystem.map(s => s.count));
                        const percentage = (item.count / maxCount) * 100;
                        return (
                            <div key={item.system} className="bg-slate-50 dark:bg-navy-800 rounded-lg p-4 hover:shadow-card-hover transition-all duration-300 group">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{item.system}</span>
                                    <span className="text-lg font-bold text-slate-900 dark:text-white">{item.count}</span>
                                </div>
                                <div className="w-full bg-slate-200 dark:bg-navy-700 rounded-full h-2">
                                    <div
                                        className="h-2 rounded-full transition-all duration-700"
                                        style={{ width: `${percentage}%`, background: BAR_COLORS[i] }}
                                    ></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Recent Orders Table */}
            <div className="card overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Order Flows</h3>
                    <Link href="/orders" className="text-xs text-primary-600 dark:text-primary-400 font-semibold hover:underline">
                        View All &rarr;
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-surface-dark-secondary border-b">
                            <tr>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Order ID</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Type</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">POD</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Progress</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Created</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-surface-dark-border">
                            {recentOrders.map((order) => (
                                <tr key={order.orderId} className="group hover:bg-slate-50 dark:hover:bg-surface-dark-secondary transition-colors">
                                    <td className="px-5 py-3">
                                        <Link href={`/orders/${order.orderId}`} className="font-mono text-xs text-primary-600 dark:text-primary-400 font-medium hover:underline">
                                            {order.orderId}
                                        </Link>
                                    </td>
                                    <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300">{order.orderType}</td>
                                    <td className="px-5 py-3">
                                        <span className={`badge ${statusColors[order.status]}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${order.status === 'FAILED' ? 'bg-red-500' : order.status === 'SUCCESS' ? 'bg-emerald-500' : order.status === 'ACTIVE' ? 'bg-indigo-500 animate-pulse-dot' : 'bg-violet-500'}`}></span>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">{order.pod}</td>
                                    <td className="px-5 py-3">
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 bg-slate-100 dark:bg-surface-dark-tertiary rounded-full h-1.5 w-20">
                                                <div
                                                    className={`h-1.5 rounded-full transition-all ${order.status === 'FAILED' ? 'bg-red-400' : order.status === 'SUCCESS' ? 'bg-emerald-400' : 'bg-primary-400'}`}
                                                    style={{ width: `${(order.currentStep! / order.totalSteps) * 100}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-[10px] text-slate-400 font-mono">{order.currentStep}/{order.totalSteps}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3 text-xs text-slate-400">{formatDate(order.createdAt)}</td>
                                    <td className="px-5 py-3 text-right">
                                        <Link href={`/orders/${order.orderId}`} className="text-slate-400 hover:text-primary-600 dark:hover:text-white transition-colors">
                                            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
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
