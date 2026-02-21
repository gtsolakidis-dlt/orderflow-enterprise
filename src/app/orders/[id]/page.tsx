'use client';

import { useState, useEffect, useRef } from 'react';
import { MOCK_ORDERS } from '@/lib/mock-data';
import { OrchestrationStep, OrderStatus } from '@/types';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const statusColors: Record<string, { bg: string; text: string; dot: string }> = {
    SUCCESS: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500' },
    FAILED: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' },
    PENDING: { bg: 'bg-slate-50 dark:bg-slate-800', text: 'text-slate-500 dark:text-slate-400', dot: 'bg-slate-400' },
    ACTIVE: { bg: 'bg-indigo-50 dark:bg-indigo-900/20', text: 'text-indigo-700 dark:text-indigo-400', dot: 'bg-indigo-500 animate-pulse-dot' },
    SKIPPED: { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' },
    TIMEOUT: { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' },
};

const systemIcons: Record<string, { icon: string; color: string }> = {
    SAP: { icon: 'database', color: 'text-blue-500' },
    SF: { icon: 'cloud', color: 'text-sky-500' },
    OIC: { icon: 'hub', color: 'text-purple-500' },
    MW: { icon: 'settings_suggest', color: 'text-slate-500' },
};

export default function OrderDetailPage() {
    const params = useParams();
    const orderId = params.id as string;
    const order = MOCK_ORDERS.find(o => o.orderId === orderId);
    const [selectedStep, setSelectedStep] = useState<OrchestrationStep | null>(null);
    const [expandedSuccessBlock, setExpandedSuccessBlock] = useState(false);
    const [payloadTab, setPayloadTab] = useState<'request' | 'response' | 'callback' | 'full'>('request');
    const failedStepRef = useRef<HTMLDivElement>(null);

    // Auto-select the failed/active step
    useEffect(() => {
        if (order) {
            const failedStep = order.steps.find(s => s.status === 'FAILED' || s.status === 'ACTIVE');
            if (failedStep) { setSelectedStep(failedStep); setPayloadTab('request'); }
        }
    }, [order]);

    // Auto-scroll to failed step
    useEffect(() => {
        if (failedStepRef.current) {
            failedStepRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [selectedStep]);

    if (!order) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-64px)]">
                <div className="text-center">
                    <span className="material-symbols-outlined text-[48px] text-slate-300">search_off</span>
                    <p className="mt-2 text-slate-500">Order not found</p>
                    <Link href="/orders" className="btn-primary mt-4 inline-flex">Back to Search</Link>
                </div>
            </div>
        );
    }

    // Group steps: collapse consecutive successes and skipped
    const firstNonSuccessIdx = order.steps.findIndex(s => s.status !== 'SUCCESS' && s.status !== ('SKIPPED' as OrderStatus));

    return (
        <div className="flex h-[calc(100vh-64px)] animate-fade-in">
            {/* Left Pane: Timeline */}
            <aside className="w-[420px] flex-shrink-0 flex flex-col border-r bg-white dark:bg-surface-dark overflow-hidden">
                {/* Order Header */}
                <div className="p-6 border-b flex-shrink-0">
                    <div className="flex items-center justify-between mb-2">
                        <span className={`badge ${order.status === 'FAILED' ? 'badge-error' : order.status === 'SUCCESS' ? 'badge-success' : 'badge-info'}`}>
                            {order.status}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{order.orderId}</span>
                    </div>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">{order.planName} — {order.orderType}</h1>
                    {order.customer && (
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">person</span>
                            {order.customer}
                        </p>
                    )}
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        {(() => { const d = new Date(order.createdAt); const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCHours().toString().padStart(2, '0')}:${d.getUTCMinutes().toString().padStart(2, '0')}`; })()}
                        {order.pod && <> • POD: {order.pod}</>}
                        {order.channel && <> • {order.channel}</>}
                    </p>
                    {/* Action Buttons */}
                    <div className="mt-4 flex gap-2">
                        <button className="btn-primary flex-1 text-xs py-2">
                            <span className="material-symbols-outlined text-[16px]">refresh</span>
                            Retry Order
                        </button>
                        <button className="btn-secondary text-xs py-2">
                            <span className="material-symbols-outlined text-[16px]">download</span>
                        </button>
                    </div>
                </div>

                {/* Timeline */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
                    {/* Collapsed Success Block */}
                    {firstNonSuccessIdx > 0 && (
                        <div className="mb-2">
                            <button
                                onClick={() => setExpandedSuccessBlock(!expandedSuccessBlock)}
                                className="w-full flex items-center gap-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/20 transition-colors text-sm"
                            >
                                <span className="material-symbols-outlined text-emerald-500 text-[20px]">
                                    {expandedSuccessBlock ? 'expand_less' : 'expand_more'}
                                </span>
                                <span className="text-emerald-700 dark:text-emerald-400 font-medium flex-1 text-left">
                                    ✓ {firstNonSuccessIdx} Steps Completed / Skipped
                                </span>
                                <span className="text-[10px] text-emerald-500 font-mono">{expandedSuccessBlock ? 'Collapse' : 'Expand'}</span>
                            </button>
                            {expandedSuccessBlock && (
                                <div className="mt-1 ml-4 border-l-2 border-emerald-200 dark:border-emerald-800 pl-4 space-y-1 py-2">
                                    {order.steps.slice(0, firstNonSuccessIdx).map((step) => (
                                        <button
                                            key={step.stepId}
                                            onClick={() => setSelectedStep(step)}
                                            className={`w-full text-left flex items-center gap-2 p-2 rounded-md text-xs transition-colors ${selectedStep?.stepId === step.stepId ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'hover:bg-slate-50 dark:hover:bg-surface-dark-secondary'}`}
                                        >
                                            <span className={`w-2 h-2 rounded-full ${step.status === ('SKIPPED' as OrderStatus) ? 'bg-amber-400' : 'bg-emerald-400'} flex-shrink-0`}></span>
                                            <span className={`${systemIcons[step.system]?.color} material-symbols-outlined text-[14px]`}>{systemIcons[step.system]?.icon}</span>
                                            <span className="text-slate-600 dark:text-slate-300 truncate flex-1">{step.name}</span>
                                            <span className="text-[10px] text-slate-400 font-mono">{step.system}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Remaining Steps */}
                    <div className="space-y-1">
                        {order.steps.slice(firstNonSuccessIdx >= 0 ? firstNonSuccessIdx : 0).map((step, idx) => {
                            const sc = statusColors[step.status];
                            const isFailed = step.status === 'FAILED' || step.status === 'ACTIVE';
                            const isCallback = step.communicationType === 'ASYNC_IN';
                            return (
                                <div
                                    key={`${step.stepId}-${idx}`}
                                    ref={isFailed ? failedStepRef : undefined}
                                    className="relative"
                                >
                                    {/* Connector line */}
                                    {idx > 0 && (
                                        <div className={`absolute left-[19px] -top-1 h-2 w-0.5 ${step.status === 'PENDING' ? 'bg-slate-200 dark:bg-slate-700' : sc.dot}`}></div>
                                    )}
                                    <button
                                        onClick={() => { setSelectedStep(step); setPayloadTab('request'); }}
                                        className={`w-full text-left flex items-start gap-3 p-3 rounded-lg transition-all duration-150
                      ${selectedStep?.stepId === step.stepId && selectedStep?.stepPriority === step.stepPriority
                                                ? `${sc.bg} ring-1 ring-inset ${step.status === 'FAILED' ? 'ring-red-300 dark:ring-red-700' : 'ring-primary-200 dark:ring-primary-800'}`
                                                : 'hover:bg-slate-50 dark:hover:bg-surface-dark-secondary'
                                            }
                      ${isCallback ? 'ml-6' : ''}`}
                                    >
                                        {/* Step indicator */}
                                        <div className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${sc.dot}`}></div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className={`${systemIcons[step.system]?.color} material-symbols-outlined text-[16px]`}>{systemIcons[step.system]?.icon}</span>
                                                <span className={`text-sm font-medium ${sc.text} truncate`}>{step.name}</span>
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] font-mono text-slate-400">
                                                    {step.system} • {step.bound === 'OUT' ? 'Outbound' : 'Callback'} • {step.mandatory ? 'Required' : 'Optional'}
                                                </span>
                                            </div>
                                            {step.errorMessage && (
                                                <p className="text-[11px] text-red-500 dark:text-red-400 mt-1 truncate">{step.errorMessage}</p>
                                            )}
                                        </div>
                                        <span className={`badge text-[10px] ${step.status === 'FAILED' ? 'badge-error' : step.status === 'SUCCESS' ? 'badge-success' : step.status === 'ACTIVE' ? 'badge-info' : step.status === ('SKIPPED' as OrderStatus) ? 'badge-warning' : 'badge-pending'}`}>
                                            {step.status}
                                        </span>
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </aside>

            {/* Right Pane: Payload Details */}
            <div className="flex-1 flex flex-col bg-surface-secondary dark:bg-surface-dark overflow-hidden">
                {selectedStep ? (
                    <>
                        {/* Step Header */}
                        <div className="p-6 border-b bg-white dark:bg-surface-dark-secondary flex-shrink-0">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{selectedStep.name}</h2>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Step {selectedStep.stepPriority} • {selectedStep.system} • {selectedStep.bound === 'OUT' ? 'Outbound Sync' : 'Async Callback'}
                                    </p>
                                </div>
                                {selectedStep.status === 'FAILED' && (
                                    <div className="flex gap-2">
                                        <button className="btn-primary text-xs py-2">
                                            <span className="material-symbols-outlined text-[14px]">replay</span>
                                            Retry Step
                                        </button>
                                        <button className="btn-secondary text-xs py-2">
                                            <span className="material-symbols-outlined text-[14px]">edit</span>
                                            Edit & Retry
                                        </button>
                                        <button className="btn-secondary text-xs py-2 text-amber-600 dark:text-amber-400">
                                            <span className="material-symbols-outlined text-[14px]">skip_next</span>
                                            Force Success
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Error Banner */}
                            {selectedStep.errorMessage && (
                                <div className="mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-start gap-2">
                                    <span className="material-symbols-outlined text-red-500 text-[18px] mt-0.5">error</span>
                                    <div>
                                        <p className="text-sm font-medium text-red-700 dark:text-red-400">Step Failed</p>
                                        <p className="text-xs text-red-600 dark:text-red-300 mt-0.5">{selectedStep.errorMessage}</p>
                                    </div>
                                </div>
                            )}
                        </div>


                        {/* Payload Viewer — Tabbed */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                            {(() => {
                                const payload = selectedStep.payload as Record<string, unknown> | undefined;
                                const hasRequest = payload && 'request' in payload;
                                const hasResponse = payload && 'response' in payload;
                                const hasCallback = payload && 'callbackPayload' in payload;

                                type TabKey = 'request' | 'response' | 'callback' | 'full';
                                const tabs: { key: TabKey; label: string; data: unknown }[] = [];
                                if (hasRequest) tabs.push({ key: 'request', label: 'Request', data: (payload as Record<string, unknown>).request });
                                if (hasResponse) tabs.push({ key: 'response', label: 'Response', data: (payload as Record<string, unknown>).response });
                                if (hasCallback) tabs.push({ key: 'callback', label: 'Callback', data: (payload as Record<string, unknown>).callbackPayload });
                                tabs.push({ key: 'full', label: 'Full Payload', data: payload });

                                return (
                                    <>
                                        <div className="mb-3 flex items-center justify-between">
                                            <div className="flex items-center gap-1 bg-slate-100 dark:bg-navy-800 rounded-lg p-0.5">
                                                {tabs.map((tab) => (
                                                    <button
                                                        key={tab.key}
                                                        onClick={() => setPayloadTab(tab.key)}
                                                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${payloadTab === tab.key
                                                            ? 'bg-white dark:bg-navy-700 text-slate-900 dark:text-white shadow-sm'
                                                            : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                                            }`}
                                                    >
                                                        {tab.label}
                                                    </button>
                                                ))}
                                            </div>
                                            <button
                                                onClick={() => { navigator.clipboard.writeText(JSON.stringify(tabs.find(t => t.key === payloadTab)?.data, null, 2)); }}
                                                className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium flex items-center gap-1"
                                            >
                                                <span className="material-symbols-outlined text-[14px]">content_copy</span>
                                                Copy JSON
                                            </button>
                                        </div>
                                        <div className="bg-slate-900 dark:bg-[#0d1117] rounded-lg p-4 overflow-auto font-mono text-xs leading-relaxed text-green-400 max-h-[calc(100vh-280px)]">
                                            <pre className="whitespace-pre-wrap break-words">
                                                {JSON.stringify(
                                                    tabs.find(t => t.key === payloadTab)?.data || {},
                                                    null,
                                                    2
                                                )}
                                            </pre>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-400">
                        <div className="text-center">
                            <span className="material-symbols-outlined text-[48px]">touch_app</span>
                            <p className="mt-2 text-sm">Select a step to view its payload</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
