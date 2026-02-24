'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Link from 'next/link';
import { useUIStore } from '@/lib/store';

export interface ToastMessage {
    id: string;
    type: 'SUCCESS' | 'FAILED' | 'INFO';
    title: string;
    message: string;
    orderId?: string;
    system?: string;
}

interface ToastContextType {
    addToast: (toast: Omit<ToastMessage, 'id'>) => void;
    removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const addToast = (toast: Omit<ToastMessage, 'id'>) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts(prev => [...prev, { ...toast, id }]);
    };

    const removeToast = (id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    // SSE Connection for Live Updates
    useEffect(() => {
        let eventSource: EventSource | null = null;

        // Debounce connection to prevent React Strict Mode / HMR from exhausting 
        // the browser's 6-connection limit to localhost, which blocks Next.js routing.
        const timeoutId = setTimeout(() => {
            eventSource = new EventSource('/api/stream');

            eventSource.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);

                    if (data.type === 'order_update') {
                        // 1. Show ephemeral toast
                        addToast({
                            type: data.status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
                            title: `Order ${data.orderId} Update`,
                            message: data.message,
                            orderId: data.orderId,
                            system: data.system
                        });

                        // 2. Persist to global notification center
                        useUIStore.getState().addNotification({
                            type: data.status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
                            title: `Order ${data.orderId} Update`,
                            message: data.message,
                            orderId: data.orderId,
                            system: data.system
                        });
                    }
                } catch (e) {
                    console.error("Error parsing SSE data", e);
                }
            };

            eventSource.onerror = () => {
                // Silently attempt reconnects as per EventSource spec
                console.log("SSE Connection lost, reconnecting...");
            };
        }, 500);

        return () => {
            clearTimeout(timeoutId);
            if (eventSource) {
                eventSource.close();
            }
        };
    }, []);

    return (
        <ToastContext.Provider value={{ addToast, removeToast }}>
            {children}
            {/* Toast Container */}
            <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
                {toasts.map((toast) => (
                    <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function ToastItem({ toast, onRemove }: { toast: ToastMessage, onRemove: () => void }) {
    useEffect(() => {
        const timer = setTimeout(onRemove, 6000); // Auto remove after 6s
        return () => clearTimeout(timer);
    }, [onRemove]);

    const isSuccess = toast.type === 'SUCCESS';
    const isFailed = toast.type === 'FAILED';

    return (
        <div className={`pointer-events-auto w-[320px] rounded-xl shadow-lg border p-4 animate-slide-up bg-white dark:bg-surface-dark-secondary relative overflow-hidden ${isSuccess ? 'border-emerald-200 dark:border-emerald-800' :
            isFailed ? 'border-red-200 dark:border-red-800' :
                'border-slate-200 dark:border-slate-700'
            }`}>
            {/* Left Accent Bar */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${isSuccess ? 'bg-emerald-500' :
                isFailed ? 'bg-red-500' :
                    'bg-blue-500'
                }`} />

            <div className="flex items-start gap-3 relative">
                <div className={`mt-0.5 flex-shrink-0 ${isSuccess ? 'text-emerald-500' :
                    isFailed ? 'text-red-500' :
                        'text-blue-500'
                    }`}>
                    <span className="material-symbols-outlined text-[20px]">
                        {isSuccess ? 'check_circle' : isFailed ? 'error' : 'info'}
                    </span>
                </div>

                <div className="flex-1 min-w-0 pr-6">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center justify-between gap-2">
                        <span className="truncate">
                            Order{' '}
                            <Link href={`/orders/${toast.orderId}`} className="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                                {toast.orderId}
                            </Link>{' '}
                            Update
                        </span>
                        {toast.system && <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider flex-shrink-0">{toast.system}</span>}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 pb-1">{toast.message}</p>
                </div>

                <button
                    onClick={onRemove}
                    className="absolute top-0 right-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
            </div>
        </div>
    );
}
