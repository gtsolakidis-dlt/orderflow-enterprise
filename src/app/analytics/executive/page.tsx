'use client';

import { MOCK_DASHBOARD_METRICS, MOCK_ORDERS, ORCHESTRATION_PLANS } from '@/lib/mock-data';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

function formatNumber(n: number): string {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

const COLORS = {
    success: '#10B981',
    failed: '#EF4444',
    active: '#6366F1',
    pending: '#8B5CF6',
};

const SYSTEM_COLORS: Record<string, string> = {
    SAP: '#0D8ECF',
    SF: '#00A3E0',
    OIC: '#E8501E',
    MW: '#F59E0B',
};

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { fill: string } }> }) {
    if (!active || !payload?.[0]) return null;
    return (
        <div className="bg-white dark:bg-navy-800 border rounded-lg shadow-glass p-3 text-xs">
            <p className="font-semibold text-slate-700 dark:text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: payload[0].payload.fill }}></span>
                {payload[0].name}: <span className="font-bold">{payload[0].value}</span>
            </p>
        </div>
    );
}

export default function ExecutiveViewPage() {
    const metrics = MOCK_DASHBOARD_METRICS;

    // Status distribution
    const statusData = [
        { name: 'Success', value: MOCK_ORDERS.filter(o => ['SUCCESS', 'Completed'].includes(o.status as string)).length, fill: COLORS.success },
        { name: 'Failed', value: MOCK_ORDERS.filter(o => ['FAILED', 'Failed'].includes(o.status as string)).length, fill: COLORS.failed },
        { name: 'In Progress', value: MOCK_ORDERS.filter(o => ['ACTIVE', 'In Progress', 'In progress'].includes(o.status as string)).length, fill: COLORS.active },
        { name: 'Pending', value: MOCK_ORDERS.filter(o => ['PENDING', 'Pending'].includes(o.status as string)).length, fill: COLORS.pending },
    ];

    // System distribution
    const systemCalls = MOCK_ORDERS.flatMap(o => o.steps);
    const systemData = Object.entries(
        systemCalls.reduce((acc, step) => {
            acc[step.system] = (acc[step.system] || 0) + 1;
            return acc;
        }, {} as Record<string, number>)
    ).map(([name, value]) => ({ name, value, fill: SYSTEM_COLORS[name] || '#94A3B8' }));

    // Plan complexity
    const planData = ORCHESTRATION_PLANS.map(p => ({
        name: `${p.planName} (${p.orderType})`,
        steps: p.steps.length,
        mandatory: p.steps.filter(s => s.mandatory).length,
        optional: p.steps.filter(s => !s.mandatory).length,
    }));

    // POD distribution
    const podData = Object.entries(
        MOCK_ORDERS.reduce((acc, o) => { acc[o.pod] = (acc[o.pod] || 0) + 1; return acc; }, {} as Record<string, number>)
    ).map(([name, value]) => ({ name, value }));

    return (
        <div className="p-6 space-y-6 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold gradient-text">Executive View</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">High-level operational analytics &bull; PPC</p>
            </div>

            {/* Top KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {[
                    { label: 'Total Orders', value: formatNumber(metrics.totalOrders), icon: 'receipt_long', color: 'text-primary-600' },
                    { label: 'Success Rate', value: `${metrics.successRate}%`, icon: 'check_circle', color: 'text-emerald-500' },
                    { label: 'Failed', value: metrics.failedOrders, icon: 'error', color: 'text-red-500' },
                    { label: 'Active', value: metrics.activeOrders, icon: 'sync', color: 'text-indigo-500' },
                    { label: 'Plans', value: ORCHESTRATION_PLANS.length, icon: 'account_tree', color: 'text-amber-500' },
                    { label: 'Avg Resolution', value: metrics.avgResolutionTime, icon: 'timer', color: 'text-violet-500' },
                ].map(kpi => (
                    <div key={kpi.label} className="card p-4 text-center group">
                        <span className={`material-symbols-outlined text-[24px] ${kpi.color} group-hover:scale-110 transition-transform inline-block`}>{kpi.icon}</span>
                        <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{kpi.value}</p>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">{kpi.label}</p>
                    </div>
                ))}
            </div>

            {/* Charts Row 1: Donuts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Status Distribution - Donut */}
                <div className="card p-6 flex flex-col justify-center">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Order Status Distribution</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <defs>
                                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.1" />
                                </filter>
                            </defs>
                            <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                                nameKey="name"
                                stroke="none"
                                filter="url(#shadow)"
                            >
                                {statusData.map((entry, i) => (
                                    <Cell key={i} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'transparent' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 mt-4">
                        {statusData.map(d => (
                            <div key={d.name} className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full shadow-sm" style={{ background: d.fill }}></span>
                                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{d.name}: <span className="font-bold">{d.value}</span></span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* System Distribution - Donut */}
                <div className="card p-6 flex flex-col justify-center">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Integration System Calls</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <defs>
                                <filter id="shadow2" x="-20%" y="-20%" width="140%" height="140%">
                                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.1" />
                                </filter>
                            </defs>
                            <Pie
                                data={systemData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                                nameKey="name"
                                stroke="none"
                                filter="url(#shadow2)"
                            >
                                {systemData.map((entry, i) => (
                                    <Cell key={i} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'transparent' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 mt-4">
                        {systemData.map(d => (
                            <div key={d.name} className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full shadow-sm" style={{ background: d.fill }}></span>
                                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{d.name}: <span className="font-bold">{d.value}</span></span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Charts Row 2: Bar & List */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Plan Complexity */}
                <div className="card p-6 lg:col-span-2 flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Orchestration Plan Complexity</h3>
                        <div className="flex items-center gap-4 text-xs font-medium">
                            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-gradient-to-b from-indigo-400 to-indigo-600 shadow-sm"></span> Mandatory Steps</span>
                            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-gradient-to-b from-fuchsia-400 to-fuchsia-600 shadow-sm"></span> Optional Steps</span>
                        </div>
                    </div>
                    <div className="flex-1 min-h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={planData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorMandatory" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#818CF8" stopOpacity={1} />
                                        <stop offset="100%" stopColor="#4F46E5" stopOpacity={1} />
                                    </linearGradient>
                                    <linearGradient id="colorOptional" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#E879F9" stopOpacity={1} />
                                        <stop offset="100%" stopColor="#C026D3" stopOpacity={1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.15)" />
                                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B', fontWeight: 500 }} axisLine={false} tickLine={false} interval={0} angle={-20} textAnchor="end" height={60} dy={10} />
                                <YAxis tick={{ fontSize: 10, fill: '#64748B', fontWeight: 500 }} axisLine={false} tickLine={false} dx={-10} />
                                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(148,163,184,0.05)' }} />
                                <Bar dataKey="mandatory" name="Mandatory" stackId="a" fill="url(#colorMandatory)" radius={[0, 0, 4, 4]} maxBarSize={40} />
                                <Bar dataKey="optional" name="Optional" stackId="a" fill="url(#colorOptional)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* POD Distribution */}
                <div className="card p-6 lg:col-span-1 flex flex-col">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-6">Orders by POD</h3>
                    <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar pr-2 max-h-[350px]">
                        {podData.map((pod, i) => {
                            const maxVal = Math.max(...podData.map(p => p.value));
                            const pct = (pod.value / maxVal) * 100;
                            const colors = ['from-primary-500 to-primary-600', 'from-accent-500 to-accent-600', 'from-indigo-500 to-indigo-600', 'from-emerald-500 to-emerald-600'];
                            return (
                                <div key={pod.name} className="group">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-primary-500 transition-colors">{pod.name}</span>
                                        <span className="text-xs font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-navy-800 px-2 py-0.5 rounded-md">{pod.value}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-surface-dark-border rounded-full h-2 overflow-hidden">
                                        <div
                                            className={`bg-gradient-to-r ${colors[i % colors.length]} h-full rounded-full transition-all duration-1000 ease-out`}
                                            style={{ width: `${pct}%` }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
