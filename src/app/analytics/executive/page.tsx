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
        { name: 'Success', value: MOCK_ORDERS.filter(o => o.status === 'SUCCESS').length, fill: COLORS.success },
        { name: 'Failed', value: MOCK_ORDERS.filter(o => o.status === 'FAILED').length, fill: COLORS.failed },
        { name: 'Active', value: MOCK_ORDERS.filter(o => o.status === 'ACTIVE').length, fill: COLORS.active },
        { name: 'Pending', value: MOCK_ORDERS.filter(o => o.status === 'PENDING').length, fill: COLORS.pending },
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

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Status Distribution - Donut */}
                <div className="card p-6">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Order Status Distribution</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={80}
                                paddingAngle={3}
                                dataKey="value"
                                nameKey="name"
                            >
                                {statusData.map((entry, i) => (
                                    <Cell key={i} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip content={<ChartTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-3 mt-2">
                        {statusData.map(d => (
                            <span key={d.name} className="flex items-center gap-1.5 text-[10px] text-slate-500">
                                <span className="w-2 h-2 rounded-full" style={{ background: d.fill }}></span>
                                {d.name}: {d.value}
                            </span>
                        ))}
                    </div>
                </div>

                {/* System Distribution - Donut */}
                <div className="card p-6">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Integration System Calls</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie
                                data={systemData}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={80}
                                paddingAngle={3}
                                dataKey="value"
                                nameKey="name"
                            >
                                {systemData.map((entry, i) => (
                                    <Cell key={i} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip content={<ChartTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-3 mt-2">
                        {systemData.map(d => (
                            <span key={d.name} className="flex items-center gap-1.5 text-[10px] text-slate-500">
                                <span className="w-2 h-2 rounded-full" style={{ background: d.fill }}></span>
                                {d.name}: {d.value}
                            </span>
                        ))}
                    </div>
                </div>

                {/* POD Distribution */}
                <div className="card p-6">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Orders by POD</h3>
                    <div className="space-y-3 mt-6">
                        {podData.map((pod, i) => {
                            const maxVal = Math.max(...podData.map(p => p.value));
                            const pct = (pod.value / maxVal) * 100;
                            const colors = ['from-primary-500 to-primary-400', 'from-accent-500 to-accent-400', 'from-indigo-500 to-indigo-400', 'from-emerald-500 to-emerald-400'];
                            return (
                                <div key={pod.name}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{pod.name}</span>
                                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{pod.value}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-navy-800 rounded-full h-2.5">
                                        <div
                                            className={`bg-gradient-to-r ${colors[i % colors.length]} h-2.5 rounded-full transition-all duration-700`}
                                            style={{ width: `${pct}%` }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Plan Complexity */}
            <div className="card p-6">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Orchestration Plan Complexity</h3>
                    <div className="flex items-center gap-3 text-[10px]">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary-500"></span> Mandatory</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-300"></span> Optional</span>
                    </div>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={planData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                        <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94a3b8' }} interval={0} angle={-20} textAnchor="end" height={60} />
                        <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar dataKey="mandatory" name="Mandatory" stackId="a" fill="#0D8ECF" radius={[0, 0, 0, 0]} />
                        <Bar dataKey="optional" name="Optional" stackId="a" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
