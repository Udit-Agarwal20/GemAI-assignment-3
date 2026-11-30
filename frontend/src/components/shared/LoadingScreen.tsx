import React from 'react';
import { Zap } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{ background: 'var(--bg)' }}
      role="status"
      aria-label="Loading SYNAPSE AI"
    >
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: 'var(--accent)' }}
        >
          <Zap size={22} style={{ color: 'var(--bg)' }} strokeWidth={2.5} />
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="font-display font-semibold text-sm tracking-tight"
            style={{ color: 'var(--text)' }}
          >
            SYNAPSE
          </span>
          <span className="text-sm" style={{ color: 'var(--muted)' }}>
            AI
          </span>
        </div>
        <div className="flex gap-1.5">
          <div className="thinking-dot" />
          <div className="thinking-dot" />
          <div className="thinking-dot" />
        </div>
      </div>
    </div>
  );
}

