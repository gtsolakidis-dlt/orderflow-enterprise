'use client';

import { MOCK_ORDERS } from '@/lib/mock-data';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

function formatDate(iso: string): string {
    const d = new Date(iso);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const h = d.getUTCHours().toString().padStart(2, '0');
    const m = d.getUTCMinutes().toString().padStart(2, '0');
    return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${h}:${m}`;
}

export default function ActiveFlowsPage() {
    const activeOrders = MOCK_ORDERS.filter(o => {
        const s = o.status as string;
        return s === 'ACTIVE' || s === 'PENDING' || s === 'In Progress' || s === 'In progress';
    });
    const [tick, setTick] = useState(0);

    // Simulate real-time pulse
    useEffect(() => {
        const timer = setInterval(() => setTick(t => t + 1), 3000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="p-6 space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold gradient-text">Active Flows</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {activeOrders.length} orders currently in progress
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse-dot ml-2"></span>
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <span className="material-symbols-outlined text-[14px]">update</span>
                        Auto-refresh: 3s
                    </div>
                    <button className="btn-primary text-xs py-2" key={tick}>
                        <span className="material-symbols-outlined text-[16px]">refresh</span>
                        Refresh
                    </button>
                </div>
            </div>

            {/* Flow Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {activeOrders.map((order) => {
                    const progress = ((order.currentStep || 0) / order.totalSteps) * 100;
                    const activeStep = order.steps.find(s => (s.status as string) === 'ACTIVE' || (s.status as string) === 'In Progress' || (s.status as string) === 'In progress');
                    const pendingCount = order.steps.filter(s => (s.status as string) === 'PENDING' || (s.status as string) === 'Pending').length;
                    const completedCount = order.steps.filter(s => (s.status as string) === 'SUCCESS' || (s.status as string) === 'Completed').length;

                    return (
                        <Link
                            key={order.orderId}
                            href={`/orders/${order.orderId}`}
                            className="card p-5 hover:shadow-card-hover transition-all duration-300 group"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span className={`badge ${['ACTIVE', 'In Progress', 'In progress'].includes(order.status as string) ? 'badge-info' : 'badge-pending'}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${['ACTIVE', 'In Progress', 'In progress'].includes(order.status as string) ? 'bg-indigo-500 animate-pulse-dot' : 'bg-violet-500'}`}></span>
                                        {order.status}
                                    </span>
                                    <span className="font-mono text-xs text-primary-600 dark:text-primary-400">{order.orderId}</span>
                                </div>
                                <span className="material-symbols-outlined text-slate-300 dark:text-slate-600 text-[18px] group-hover:text-primary-500 transition-colors">
                                    arrow_forward
                                </span>
                            </div>

                            {/* Plan Info */}
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">{order.planName} — {order.orderType}</h3>
                            <p className="text-[11px] text-slate-400">POD: {order.pod} &bull; {formatDate(order.createdAt)}</p>

                            {/* Current Step */}
                            {activeStep && (
                                <div className="mt-3 flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg px-3 py-2">
                                    <span className="material-symbols-outlined text-indigo-500 text-[16px] animate-spin" style={{ animationDuration: '3s' }}>sync</span>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300 truncate">{activeStep.name}</p>
                                        <p className="text-[10px] text-indigo-500 dark:text-indigo-400">{activeStep.system} &bull; Step {order.currentStep}/{order.totalSteps}</p>
                                    </div>
                                </div>
                            )}

                            {/* Progress */}
                            <div className="mt-3">
                                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                                    <span>{completedCount} completed</span>
                                    <span>{pendingCount} remaining</span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-surface-dark-tertiary rounded-full h-2">
                                    <motion.div
                                        className="bg-gradient-to-r from-primary-500 to-primary-400 h-2 rounded-full"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progress}%` }}
                                        transition={{ duration: 0.8, ease: "easeOut" }}
                                    ></motion.div>
                                </div>
                            </div>

                            {/* Step Timeline Mini-Map */}
                            <div className="mt-3 flex items-center gap-0.5">
                                {order.steps
                                    .filter(step => !['SKIPPED', 'Skipped', 'Not Required'].includes(step.status as string))
                                    .map((step, i) => (
                                        <motion.div
                                            layout
                                            key={i}
                                            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${['SUCCESS', 'Completed'].includes(step.status as string) ? 'bg-emerald-400' :
                                                ['ACTIVE', 'In Progress', 'In progress'].includes(step.status as string) ? 'bg-indigo-500 animate-pulse shadow-[0_0_6px_rgba(99,102,241,0.5)]' :
                                                    ['FAILED', 'Failed'].includes(step.status as string) ? 'bg-red-400' :
                                                        'bg-slate-200 dark:bg-slate-700'
                                                }`}
                                            title={`Step: ${step.name} — ${step.status}`}
                                        ></motion.div>
                                    ))}
                            </div>
                        </Link>
                    );
                })}
            </div>

            {activeOrders.length === 0 && (
                <div className="card p-12 text-center">
                    <span className="material-symbols-outlined text-[48px] text-slate-300 dark:text-slate-600">check_circle</span>
                    <p className="text-sm text-slate-500 mt-2">All flows have completed. No active orders.</p>
                </div>
            )}
        </div>
    );
}
