'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const CustomSelect = ({
    value,
    onChange,
    options,
    placeholder,
    minWidth = '140px'
}: {
    value: string,
    onChange: (v: string) => void,
    options: { label: string, value: string }[],
    placeholder: string,
    minWidth?: string
}) => {
    const [open, setOpen] = useState(false);
    return (
        <div className="relative group" style={{ minWidth }}>
            <button
                onClick={() => setOpen(!open)}
                onBlur={() => setTimeout(() => setOpen(false), 200)}
                className={`input-field py-3 text-left w-full flex items-center justify-between transition-all ${open ? 'ring-2 ring-inset ring-primary shadow-glow-primary' : ''}`}
            >
                <span className={value ? 'text-slate-900 dark:text-white font-medium truncate pr-2' : 'text-slate-500 truncate pr-2'}>
                    {value ? options.find(o => o.value === value)?.label : placeholder}
                </span>
                <span className={`material-symbols-outlined text-[18px] text-slate-400 transition-transform duration-200 flex-shrink-0 ${open ? 'rotate-180' : ''}`}>expand_more</span>
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        transition={{ duration: 0.15 }}
                        className="absolute z-50 mt-2 w-full min-w-max bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700 shadow-xl rounded-xl overflow-hidden"
                    >
                        <div className="max-h-60 overflow-y-auto custom-scrollbar p-1.5 flex flex-col gap-0.5">
                            <button
                                onClick={() => { onChange(''); setOpen(false); }}
                                className={`w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-slate-50 dark:hover:bg-navy-700/50 transition-colors truncate ${!value ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium' : 'text-slate-700 dark:text-slate-300'}`}
                            >
                                {placeholder}
                            </button>
                            {options.map(opt => (
                                <button
                                    key={opt.value}
                                    onClick={() => { onChange(opt.value); setOpen(false); }}
                                    className={`w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-slate-50 dark:hover:bg-navy-700/50 transition-colors truncate ${value === opt.value ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium' : 'text-slate-700 dark:text-slate-300'}`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
