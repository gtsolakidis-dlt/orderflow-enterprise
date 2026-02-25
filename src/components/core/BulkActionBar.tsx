'use client';

import { AnimatePresence, motion } from 'framer-motion';

interface BulkActionBarProps {
    selectedCount: number;
    onClear: () => void;
    onRetryAll: () => void;
    onExport: () => void;
}

export function BulkActionBar({ selectedCount, onClear, onRetryAll, onExport }: BulkActionBarProps) {
    return (
        <AnimatePresence>
            {selectedCount > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 50, scale: 0.95 }}
                    // Use a fixed position at the bottom of the screen (minus sidebar)
                    className="fixed bottom-6 left-[260px] right-0 z-50 flex justify-center pointer-events-none"
                >
                    <div className="bg-navy-900 dark:bg-navy-800 text-white rounded-xl shadow-2xl border border-navy-700/50 flex items-center px-4 py-3 gap-6 pointer-events-auto backdrop-blur-xl">
                        {/* Count & Clear */}
                        <div className="flex items-center gap-3 border-r border-navy-700/50 pr-6">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary-500 text-xs font-bold font-mono">
                                {selectedCount}
                            </span>
                            <span className="text-sm font-medium tracking-wide">Orders Selected</span>
                            <button
                                onClick={onClear}
                                className="text-xs text-navy-300 hover:text-white transition-colors underline ml-2"
                            >
                                Clear
                            </button>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={onRetryAll}
                                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                            >
                                <span className="material-symbols-outlined text-[16px]">replay</span>
                                Bulk Retry
                            </button>
                            <button
                                onClick={onExport}
                                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                            >
                                <span className="material-symbols-outlined text-[16px]">download</span>
                                Export CSV
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
