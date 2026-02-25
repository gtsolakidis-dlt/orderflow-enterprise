'use client';

import React, { memo } from 'react';
import Editor, { DiffEditor } from '@monaco-editor/react';

interface PayloadViewerProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    payload: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    originalPayload?: any; // Phase 10: If provided, renders the Diff view
    language?: string;
    height?: string;
    readOnly?: boolean;
    theme?: 'vs-dark' | 'light';
    onChange?: (value: string | undefined) => void;
}

export const PayloadViewer = memo(function PayloadViewer({
    payload,
    originalPayload,
    language = 'json',
    height = '400px',
    readOnly = true,
    theme = 'vs-dark',
    onChange
}: PayloadViewerProps) {
    const stringified = typeof payload === 'string'
        ? payload
        : (payload ? JSON.stringify(payload, null, 2) : '// No payload provided');

    const originalStringified = typeof originalPayload === 'string'
        ? originalPayload
        : (originalPayload ? JSON.stringify(originalPayload, null, 2) : '');

    const commonOptions = {
        readOnly,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        fontSize: 12,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        wordWrap: 'on' as const,
        folding: true,
        lineNumbers: 'on' as const,
        renderLineHighlight: 'all' as const,
        padding: { top: 16, bottom: 16 }
    };

    const LoadingFallback = (
        <div className="h-full w-full flex items-center justify-center text-sm text-slate-400 bg-[#1e1e1e]">
            <span className="material-symbols-outlined animate-spin mr-2">sync</span>
            Initializing Monaco...
        </div>
    );

    return (
        <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-[#1e1e1e]" style={{ height }}>
            {originalPayload ? (
                <DiffEditor
                    height="100%"
                    language={language}
                    original={originalStringified}
                    modified={stringified}
                    theme={theme}
                    options={{
                        ...commonOptions,
                        renderSideBySide: false, // Inline diffs are easier to read in narrow modals
                        ignoreTrimWhitespace: false,
                    }}
                    loading={LoadingFallback}
                />
            ) : (
                <Editor
                    height="100%"
                    defaultLanguage={language}
                    value={stringified}
                    theme={theme}
                    onChange={onChange}
                    options={commonOptions}
                    loading={LoadingFallback}
                />
            )}
        </div>
    );
});
