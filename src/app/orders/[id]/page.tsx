'use client';

import { useState, useEffect, useRef } from 'react';
import { MOCK_ORDERS } from '@/lib/mock-data';
import { OrchestrationStep, OrderStatus } from '@/types';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { PayloadViewer } from '@/components/payload-viewer';
import { motion, AnimatePresence } from 'framer-motion';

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
    const router = useRouter();

    // Action Modal State
    const [actionModal, setActionModal] = useState<'retry' | 'edit' | 'force_success' | null>(null);
    const [isMutating, setIsMutating] = useState(false);
    const [editablePayload, setEditablePayload] = useState<string>('');
    const [showDiff, setShowDiff] = useState(false); // Phase 10

    const handleAction = async (actionType: 'retry' | 'edit' | 'force_success') => {
        setIsMutating(true);
        // Simulate network latency (1.5s)
        await new Promise(r => setTimeout(r, 1500));

        if (order && selectedStep) {
            // In-memory mutation for demonstration purposes
            if (actionType === 'force_success') {
                selectedStep.status = 'SUCCESS';
                selectedStep.errorMessage = undefined;
            } else if (actionType === 'retry' || actionType === 'edit') {
                selectedStep.status = 'SUCCESS';
                selectedStep.errorMessage = undefined;
            }

            // Advance the order status if this was the only failed step
            const remainingFailures = order.steps.filter(s => s.status === 'FAILED' || s.status === 'ACTIVE');
            if (remainingFailures.length === 0) {
                order.status = 'SUCCESS';
            } else {
                // Find next step and make it ACTIVE
                const nextStepIdx = order.steps.findIndex(s => s.status === 'PENDING');
                if (nextStepIdx !== -1) {
                    order.steps[nextStepIdx].status = 'ACTIVE';
                }
                order.status = 'ACTIVE';
            }
            // Trigger UI refresh
            router.refresh();
        }

        setIsMutating(false);
        setActionModal(null);
        setEditablePayload('');
    };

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
                                <motion.div
                                    layoutId={`step-card-${step.stepId}`}
                                    key={`${step.stepId}-${idx}`}
                                    ref={isFailed ? failedStepRef : undefined}
                                    className="relative"
                                >
                                    {/* Connector line */}
                                    {idx > 0 && (
                                        <motion.div
                                            initial={{ scaleY: 0 }}
                                            animate={{ scaleY: 1 }}
                                            transition={{ duration: 0.4, ease: "easeOut" }}
                                            className={`absolute left-[19px] -top-1 h-2 w-0.5 origin-top ${step.status === 'PENDING' ? 'bg-slate-200 dark:bg-slate-700' : sc.dot}`}
                                        ></motion.div>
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
                                </motion.div>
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
                                        <button onClick={() => setActionModal('retry')} className="btn-primary text-xs py-2">
                                            <span className="material-symbols-outlined text-[14px]">replay</span>
                                            Retry Step
                                        </button>
                                        <button onClick={() => {
                                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                            setEditablePayload(JSON.stringify((selectedStep.payload as any)?.request || {}, null, 2));
                                            setActionModal('edit');
                                        }} className="btn-secondary text-xs py-2">
                                            <span className="material-symbols-outlined text-[14px]">edit</span>
                                            Edit & Retry
                                        </button>
                                        <button onClick={() => setActionModal('force_success')} className="btn-secondary text-xs py-2 text-amber-600 dark:text-amber-400">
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
                                        <div className="relative h-[calc(100vh-320px)] w-full overflow-hidden mt-3 rounded-lg border border-slate-200 dark:border-slate-700">
                                            <PayloadViewer
                                                payload={tabs.find(t => t.key === payloadTab)?.data || {}}
                                                height="100%"
                                            />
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

            {/* ACTION MODALS */}
            <AnimatePresence>
                {actionModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            layoutId={`step-card-${selectedStep?.stepId}`}
                            transition={{ duration: 0.3, type: "spring", stiffness: 350, damping: 35 }}
                            className="bg-white dark:bg-surface-dark border shadow-xl rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            {/* Header */}
                            <div className="p-5 border-b bg-slate-50 dark:bg-surface-dark-secondary">
                                <h2 className="text-lg font-bold">
                                    {actionModal === 'retry' ? 'Confirm Retry Step' :
                                        actionModal === 'edit' ? 'Edit Request & Retry' :
                                            'Force Success Verification'}
                                </h2>
                                <p className="text-sm text-slate-500 mt-1">
                                    {actionModal === 'retry' ? 'The exact same request payload will be resent to the target system.' :
                                        actionModal === 'edit' ? 'Modify the JSON payload below before resubmitting.' :
                                            'This will mark the step as successful without communicating with the external system. Ensure you have handled this manually.'}
                                </p>
                            </div>

                            {/* Body */}
                            <div className="p-5 flex-1 overflow-auto min-h-[150px]">
                                {actionModal === 'edit' ? (
                                    <div className="flex flex-col h-[450px]">
                                        {/* Playbook & Diff Toolbar (Phase 10) */}
                                        <div className="flex items-center justify-between mb-3 px-1">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => {
                                                        try {
                                                            const p = JSON.parse(editablePayload);
                                                            setEditablePayload(JSON.stringify({ ...p, zipCode: "Gr-44222" }, null, 2));
                                                            setShowDiff(true); // Auto-show diff to see the playbook's effect
                                                        } catch { /* ignore parse errs */ }
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-500 rounded-md border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition-colors text-xs font-medium shadow-sm"
                                                    title="Auto-repair common payload omission."
                                                >
                                                    <span className="material-symbols-outlined text-[14px]">auto_fix</span>
                                                    Apply Playbook: Fix Missing ZIP
                                                </button>
                                            </div>
                                            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer font-medium hover:text-slate-800 transition-colors">
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4 rounded border-slate-300 dark:border-navy-600 text-primary-500 focus:ring-primary-500 cursor-pointer"
                                                    checked={showDiff}
                                                    onChange={(e) => setShowDiff(e.target.checked)}
                                                />
                                                View Diff (Delta)
                                            </label>
                                        </div>
                                        <div className="flex-1 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shadow-inner">
                                            <PayloadViewer
                                                payload={editablePayload}
                                                originalPayload={showDiff ? selectedStep?.payload : undefined}
                                                height="100%"
                                                readOnly={false}
                                                onChange={(val) => setEditablePayload(val || '')}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-4 bg-slate-50 dark:bg-navy-900/50 rounded-lg border text-sm text-slate-700 dark:text-slate-300">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-semibold text-slate-500">Target System:</span>
                                            <span className="font-medium px-2 py-0.5 bg-white dark:bg-navy-800 rounded border border-slate-200 dark:border-slate-700">{selectedStep?.system}</span>
                                        </div>
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-semibold text-slate-500">Operation:</span>
                                            <span className="font-medium text-right">{selectedStep?.name}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="font-semibold text-slate-500">Order ID:</span>
                                            <span className="font-mono text-xs">{order.orderId}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-4 border-t bg-slate-50 dark:bg-surface-dark-secondary flex justify-end gap-3">
                                <button
                                    onClick={() => setActionModal(null)}
                                    className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
                                    disabled={isMutating}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleAction(actionModal)}
                                    className={`btn-primary flex items-center gap-2 ${isMutating ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    disabled={isMutating}
                                >
                                    {isMutating ? (
                                        <><span className="material-symbols-outlined animate-spin text-[16px]">sync</span> Executing...</>
                                    ) : (
                                        <>Confirm Action</>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
