'use client';

import React, { memo } from 'react';
import Editor from '@monaco-editor/react';

interface PayloadViewerProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    payload: any;
    language?: string;
    height?: string;
    readOnly?: boolean;
    theme?: 'vs-dark' | 'light';
    onChange?: (value: string | undefined) => void;
}

export const PayloadViewer = memo(function PayloadViewer({
    payload,
    language = 'json',
    height = '400px',
    readOnly = true,
    theme = 'vs-dark',
    onChange
}: PayloadViewerProps) {
    const stringified = typeof payload === 'string'
        ? payload
        : (payload ? JSON.stringify(payload, null, 2) : '// No payload provided');

    return (
        <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-[#1e1e1e]" style={{ height }}>
            <Editor
                height="100%"
                defaultLanguage={language}
                value={stringified}
                theme={theme}
                onChange={onChange}
                options={{
                    readOnly,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    fontSize: 12,
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    wordWrap: 'on',
                    folding: true,
                    lineNumbers: 'on',
                    renderLineHighlight: 'all',
                    padding: { top: 16, bottom: 16 }
                }}
                loading={
                    <div className="h-full w-full flex items-center justify-center text-sm text-slate-400 bg-[#1e1e1e]">
                        <span className="material-symbols-outlined animate-spin mr-2">sync</span>
                        Initializing Monaco...
                    </div>
                }
            />
        </div>
    );
});
