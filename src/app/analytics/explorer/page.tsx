'use client';

import React, { useState, useMemo } from 'react';
import { MOCK_ORDERS } from '@/lib/mock-data';
import type { Order, OrchestrationStep } from '@/types';
import { PayloadViewer } from '@/components/payload-viewer';
import { motion, AnimatePresence } from 'framer-motion';

export default function TechnicalExplorerPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [selectedStep, setSelectedStep] = useState<OrchestrationStep | null>(null);
    const [activeTab, setActiveTab] = useState<'request' | 'response' | 'error'>('request');

    // Filter orders based on correlation ID or POD
    const filteredOrders = useMemo(() => {
        if (!searchTerm) return MOCK_ORDERS;
        const lower = searchTerm.toLowerCase();
        return MOCK_ORDERS.filter(o =>
            o.orderId.toLowerCase().includes(lower) ||
            o.pod.toLowerCase().includes(lower) ||
            o.planName.toLowerCase().includes(lower)
        );
    }, [searchTerm]);

    // Handle order selection
    const handleSelectOrder = (order: Order) => {
        setSelectedOrder(order);
        setSelectedStep(null); // Reset step selection
    };

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-4 animate-fade-in overflow-hidden pr-0">
            {/* Header */}
            <div className="flex-none mb-4 flex items-center justify-between pr-4">
                <div>
                    <h1 className="text-2xl font-bold gradient-text flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary-500">search_insights</span>
                        Diagnostic Payload Tracer
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Deep payload inspection and technical execution trace viewer</p>
                </div>
            </div>

            {/* Split Pane Layout */}
            <div className="flex-1 flex gap-4 min-h-0 overflow-hidden pr-4 pb-4">

                {/* Column 1: Order List */}
                <div className="w-[300px] xl:w-[350px] flex-none flex flex-col card overflow-hidden">
                    <div className="p-4 border-b border-surface-light dark:border-surface-dark-border bg-slate-50/50 dark:bg-navy-900/50 flex-none">
                        <div className="relative">
                            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
                            <input
                                type="text"
                                placeholder="Search Correlation ID, POD..."
                                className="input-field w-full pl-9 h-9 text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                        {filteredOrders.map(order => (
                            <div
                                key={order.orderId}
                                onClick={() => handleSelectOrder(order)}
                                className={`p-3 rounded-lg cursor-pointer mb-2 transition-colors border ${selectedOrder?.orderId === order.orderId
                                    ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800'
                                    : 'bg-white dark:bg-navy-800 border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-xs font-mono font-medium text-slate-900 dark:text-white break-all">{order.orderId}</span>
                                    <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${['SUCCESS', 'Completed'].includes(order.status as string) ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                        ['FAILED', 'Failed'].includes(order.status as string) ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                            'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                                        }`}>
                                        {(order.status as string).substring(0, 4)}
                                    </span>
                                </div>
                                <div className="text-[11px] text-slate-500 line-clamp-1">{order.planName}</div>
                                <div className="text-[10px] text-slate-400 mt-2 flex justify-between">
                                    <span>POD: {order.pod}</span>
                                    <span>{order.steps.length} Steps</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Column 2: Step Trace */}
                <div className="w-[300px] xl:w-[320px] flex-none flex flex-col card overflow-hidden">
                    <div className="p-4 border-b border-surface-light dark:border-surface-dark-border bg-slate-50/50 dark:bg-navy-900/50 flex-none">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Execution Trace</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
                            {selectedOrder ? selectedOrder.orderId : 'Select a transaction'}
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-3 relative">
                        {!selectedOrder ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-4">
                                <span className="material-symbols-outlined text-[48px] text-slate-200 dark:text-slate-700 mb-2">linear_scale</span>
                                <p className="text-sm text-slate-500">Pick a transaction from the left to load its step execution trace.</p>
                            </div>
                        ) : (
                            <div className="relative before:absolute before:inset-0 before:left-4 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 dark:before:via-slate-700 before:to-transparent">
                                {selectedOrder.steps.map((step, idx) => {
                                    const isSkipped = ['SKIPPED', 'Skipped', 'Not Required'].includes(step.status as string);
                                    if (isSkipped) return null;

                                    const isSuccess = ['SUCCESS', 'Completed'].includes(step.status as string);
                                    const isFailed = ['FAILED', 'Failed'].includes(step.status as string);
                                    const isActive = ['ACTIVE', 'In Progress'].includes(step.status as string);

                                    const isSelected = selectedStep?.stepId === step.stepId;

                                    return (
                                        <div key={idx} className="relative flex items-center justify-between group mb-4 cursor-pointer hover:translate-x-1 transition-transform" onClick={() => setSelectedStep(step)}>
                                            <div className="flex items-center gap-3 w-full relative z-10">
                                                <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 bg-white dark:bg-navy-800 shadow shrink-0 transition-colors ${isSelected ? 'border-primary-500 shadow-[0_0_10px_rgba(99,102,241,0.3)] scale-110' :
                                                    isSuccess ? 'border-emerald-500 text-emerald-500' :
                                                        isFailed ? 'border-red-500 text-red-500' :
                                                            isActive ? 'border-indigo-500 text-indigo-500 animate-pulse' :
                                                                'border-slate-300 dark:border-slate-600 text-slate-400'
                                                    }`}>
                                                    {isSuccess ? <span className="material-symbols-outlined text-[16px]">check</span> :
                                                        isFailed ? <span className="material-symbols-outlined text-[16px]">close</span> :
                                                            isActive ? <span className="material-symbols-outlined text-[16px]">sync</span> :
                                                                <span className="text-[10px] font-bold">{idx + 1}</span>}
                                                </div>

                                                <div className={`flex-1 p-3 rounded-xl border shadow-sm transition-all ${isSelected ? 'bg-primary-50/50 dark:bg-primary-900/10 border-primary-500' :
                                                    isFailed ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800' :
                                                        'bg-white dark:bg-navy-800 border-slate-200 dark:border-slate-700 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-600'
                                                    }`}>
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{step.system}</span>
                                                    </div>
                                                    <h4 className="text-[11px] font-semibold text-slate-900 dark:text-white leading-tight break-words">{step.name}</h4>

                                                    {isSelected && (
                                                        <div className="mt-2 text-[10px] text-primary-500 flex items-center gap-1 font-medium">
                                                            <span>Inspecting Payload</span>
                                                            <span className="material-symbols-outlined text-[12px]">chevron_right</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Column 3: Monaco Payload Editor */}
                <div className="flex-1 flex flex-col card overflow-hidden max-w-full min-w-0">
                    <div className="p-4 border-b border-surface-light dark:border-surface-dark-border bg-slate-50/50 dark:bg-navy-900/50 flex-none flex items-center justify-between">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Diagnostic Payload Viewer</h3>
                            {selectedStep ? (
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                    <span className="font-mono text-primary-500 font-bold">{selectedStep.system}</span> &bull; {selectedStep.name}
                                </p>
                            ) : (
                                <p className="text-[11px] text-slate-500 mt-0.5">No step selected</p>
                            )}
                        </div>

                        {selectedStep && (
                            <div className="flex bg-slate-200/50 dark:bg-navy-800 p-1 rounded-lg">
                                <button
                                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${activeTab === 'request' ? 'bg-white dark:bg-slate-700 shadow shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                                    onClick={() => setActiveTab('request')}
                                >
                                    Request JSON
                                </button>
                                <button
                                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${activeTab === 'response' ? 'bg-white dark:bg-slate-700 shadow shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                                    onClick={() => setActiveTab('response')}
                                >
                                    Response JSON
                                </button>
                                {selectedStep.errorMessage && (
                                    <button
                                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1 ${activeTab === 'error' ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 shadow shadow-sm border border-red-200 dark:border-red-800/50' : 'text-red-400 hover:bg-red-50/50 dark:hover:bg-red-900/10'}`}
                                        onClick={() => setActiveTab('error')}
                                    >
                                        <span className="material-symbols-outlined text-[14px]">warning</span>
                                        Error
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex-1 p-0 overflow-hidden flex flex-col relative bg-[#1e1e1e]">
                        <AnimatePresence mode="wait">
                            {!selectedStep ? (
                                <motion.div
                                    key="empty-state"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                                    className="m-auto text-center max-w-sm"
                                >
                                    <div className="w-16 h-16 bg-white dark:bg-navy-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600">
                                        <span className="material-symbols-outlined text-[24px]">data_object</span>
                                    </div>
                                    <h3 className="text-slate-900 dark:text-white font-medium mb-1">Raw Payload Inspector</h3>
                                    <p className="text-sm text-slate-500">Select an execution step from the trace to securely inspect its deeply nested Request and Response JSON structures via the embedded Monaco editor instance.</p>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key={`payload-${selectedStep.stepId}-${activeTab}`}
                                    initial={{ opacity: 0, x: 15 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -15 }}
                                    transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
                                    className="absolute inset-0"
                                >
                                    <PayloadViewer
                                        payload={
                                            activeTab === 'request' ? (selectedStep.payload as Record<string, unknown>)?.request :
                                                activeTab === 'response' ? (selectedStep.payload as Record<string, unknown>)?.response :
                                                    { error: selectedStep.errorMessage }
                                        }
                                        height="100%"
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

            </div>
        </div>
    );
}
