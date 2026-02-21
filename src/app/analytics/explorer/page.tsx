'use client';

import { MOCK_ORDERS, ORCHESTRATION_PLANS } from '@/lib/mock-data';
import { useState } from 'react';

type SystemFilter = 'ALL' | 'SAP' | 'SF' | 'OIC' | 'MW';
type StatusFilter = 'ALL' | 'SUCCESS' | 'FAILED' | 'ACTIVE' | 'PENDING';

export default function TechnicalExplorerPage() {
    const [systemFilter, setSystemFilter] = useState<SystemFilter>('ALL');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [selectedPlan, setSelectedPlan] = useState<string>('ALL');

    // Unique plan names
    const planNames = ['ALL', ...Array.from(new Set(ORCHESTRATION_PLANS.map(p => `${p.planName} — ${p.orderType}`)))];

    // Get all steps across orders, filtered
    const allSteps = MOCK_ORDERS.flatMap(order =>
        order.steps.map(step => ({ ...step, orderId: order.orderId, planName: order.planName, orderType: order.orderType }))
    );

    const filteredSteps = allSteps.filter(step => {
        if (systemFilter !== 'ALL' && step.system !== systemFilter) return false;
        if (statusFilter !== 'ALL' && step.status !== statusFilter) return false;
        if (selectedPlan !== 'ALL' && `${step.planName} — ${step.orderType}` !== selectedPlan) return false;
        return true;
    });

    // Aggregations
    const stepNameCounts = filteredSteps.reduce((acc, s) => {
        const key = s.name;
        if (!acc[key]) acc[key] = { name: key, total: 0, failed: 0, system: s.system };
        acc[key].total++;
        if (s.status === 'FAILED') acc[key].failed++;
        return acc;
    }, {} as Record<string, { name: string; total: number; failed: number; system: string }>);

    const stepAggregations = Object.values(stepNameCounts).sort((a, b) => b.failed - a.failed || b.total - a.total);

    const systemColors: Record<string, string> = {
        SAP: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
        SF: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
        OIC: 'bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400',
        MW: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    };

    return (
        <div className="p-6 space-y-6 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold gradient-text">Technical Explorer</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Deep analysis of step-level execution data across all orders</p>
            </div>

            {/* Filters Bar */}
            <div className="card p-4">
                <div className="flex flex-wrap items-center gap-4">
                    {/* System Filter */}
                    <div>
                        <label className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-1">System</label>
                        <div className="flex items-center gap-1">
                            {(['ALL', 'SAP', 'SF', 'OIC', 'MW'] as SystemFilter[]).map(sys => (
                                <button
                                    key={sys}
                                    onClick={() => setSystemFilter(sys)}
                                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${systemFilter === sys
                                            ? 'bg-primary-600 text-white shadow-sm'
                                            : 'bg-slate-100 dark:bg-navy-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-navy-700'
                                        }`}
                                >
                                    {sys}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-1">Status</label>
                        <div className="flex items-center gap-1">
                            {(['ALL', 'SUCCESS', 'FAILED', 'ACTIVE', 'PENDING'] as StatusFilter[]).map(status => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${statusFilter === status
                                            ? 'bg-primary-600 text-white shadow-sm'
                                            : 'bg-slate-100 dark:bg-navy-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-navy-700'
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Plan Filter */}
                    <div>
                        <label className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-1">Plan</label>
                        <select
                            value={selectedPlan}
                            onChange={e => setSelectedPlan(e.target.value)}
                            className="input-field text-xs py-1.5"
                        >
                            {planNames.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>

                    {/* Results Count */}
                    <div className="ml-auto">
                        <span className="text-xs text-slate-400">
                            <span className="font-bold text-slate-700 dark:text-white">{filteredSteps.length.toLocaleString()}</span> step executions
                        </span>
                    </div>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="card p-4 text-center">
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{filteredSteps.length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Total Executions</p>
                </div>
                <div className="card p-4 text-center">
                    <p className="text-2xl font-bold text-emerald-500">{filteredSteps.filter(s => s.status === 'SUCCESS').length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Succeeded</p>
                </div>
                <div className="card p-4 text-center">
                    <p className="text-2xl font-bold text-red-500">{filteredSteps.filter(s => s.status === 'FAILED').length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Failed</p>
                </div>
                <div className="card p-4 text-center">
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {filteredSteps.length > 0
                            ? ((filteredSteps.filter(s => s.status === 'SUCCESS').length / filteredSteps.length) * 100).toFixed(1)
                            : '0.0'
                        }%
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Success Rate</p>
                </div>
            </div>

            {/* Step Execution Table */}
            <div className="card overflow-hidden">
                <div className="p-5 border-b">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Step Execution Analysis</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Aggregated by step name &bull; sorted by failure count</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-surface-dark-secondary border-b">
                            <tr>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Step Name</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">System</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Total</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Failed</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Failure %</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Health</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-surface-dark-border">
                            {stepAggregations.slice(0, 30).map((row) => {
                                const failPct = row.total > 0 ? (row.failed / row.total) * 100 : 0;
                                return (
                                    <tr key={row.name} className="hover:bg-slate-50 dark:hover:bg-surface-dark-secondary transition-colors">
                                        <td className="px-5 py-3 text-xs font-medium text-slate-700 dark:text-slate-200">{row.name}</td>
                                        <td className="px-5 py-3">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${systemColors[row.system] || 'bg-slate-100 text-slate-500'}`}>
                                                {row.system}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300 text-right font-mono">{row.total}</td>
                                        <td className="px-5 py-3 text-xs text-right font-mono">
                                            <span className={row.failed > 0 ? 'text-red-500 font-bold' : 'text-slate-400'}>{row.failed}</span>
                                        </td>
                                        <td className="px-5 py-3 text-xs text-right font-mono">
                                            <span className={failPct > 10 ? 'text-red-500' : failPct > 0 ? 'text-amber-500' : 'text-emerald-500'}>
                                                {failPct.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="w-16 bg-slate-100 dark:bg-navy-800 rounded-full h-1.5">
                                                <div
                                                    className={`h-1.5 rounded-full transition-all ${failPct > 10 ? 'bg-red-400' : failPct > 0 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                                                    style={{ width: `${100 - failPct}%` }}
                                                ></div>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
