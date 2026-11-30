import React from 'react';
import type { RAGTrace } from '@/types';
import { X, Clock, Cpu, FileText, ChevronRight, Layers, ArrowRight } from 'lucide-react';

interface RAGInspectorProps {
  trace: RAGTrace;
  onClose: () => void;
}

export function RAGInspector({ trace, onClose }: RAGInspectorProps) {
  return (
    <div
      className="border-b animate-fade-in"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-2 border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <Layers size={14} style={{ color: 'var(--accent)' }} />
          <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
            RAG Intelligence Inspector
          </span>
          <span
            className="badge badge-muted text-[10px]"
          >
            {trace.retrievalMethod.toUpperCase()}
          </span>
        </div>
        <button className="btn-icon btn-ghost btn-sm" onClick={onClose}>
          <X size={13} style={{ color: 'var(--muted)' }} />
        </button>
      </div>

      <div className="px-4 py-3">
        {/* Pipeline visualization */}
        <div className="flex items-center gap-1.5 mb-3 overflow-x-auto hide-scrollbar">
          {[
            { label: 'Query', active: true },
            { label: 'Embed', active: true },
            { label: 'Retrieve', active: true },
            { label: 'Rerank', active: trace.rerankingEnabled },
            { label: 'Generate', active: true },
            { label: 'Cite', active: (trace.retrievedChunks?.length ?? 0) > 0 },
          ].map((step, i, arr) => (
            <React.Fragment key={step.label}>
              <div
                className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium flex-shrink-0"
                style={{
                  background: step.active ? 'rgba(199,245,138,0.1)' : 'var(--elevated)',
                  border: `1px solid ${step.active ? 'rgba(199,245,138,0.3)' : 'var(--border)'}`,
                  color: step.active ? 'var(--accent)' : 'var(--muted)',
                }}
              >
                {step.label}
              </div>
              {i < arr.length - 1 && (
                <ArrowRight size={10} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          {[
            { label: 'Chunks Retrieved', value: trace.retrievedChunks?.length ?? 0 },
            { label: 'Context Tokens', value: trace.contextTokens?.toLocaleString() ?? '—' },
            { label: 'Retrieval Latency', value: `${trace.retrievalLatencyMs}ms` },
            { label: 'Gen Latency', value: `${trace.generationLatencyMs}ms` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg p-2 text-center"
              style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
            >
              <div className="font-mono text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                {stat.value}
              </div>
              <div className="text-[10px] mt-0.5" style={{ color: 'var(--muted)' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Query info */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <p className="label mb-1" style={{ fontSize: '10px' }}>Original Query</p>
            <p className="text-xs" style={{ color: 'var(--text)' }}>{trace.originalQuery}</p>
          </div>
          {trace.rewrittenQuery && (
            <div>
              <p className="label mb-1" style={{ fontSize: '10px' }}>Rewritten Query</p>
              <p className="text-xs" style={{ color: 'var(--teal)' }}>{trace.rewrittenQuery}</p>
            </div>
          )}
        </div>

        {/* Top chunks */}
        {trace.retrievedChunks && trace.retrievedChunks.length > 0 && (
          <div>
            <p className="label mb-1.5" style={{ fontSize: '10px' }}>
              Top Retrieved Chunks ({trace.retrievedChunks.length})
            </p>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {trace.retrievedChunks.slice(0, 4).map((chunk, i) => (
                <div
                  key={chunk.id}
                  className="flex items-start gap-2 px-2.5 py-1.5 rounded text-[11px]"
                  style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
                >
                  <span
                    className="w-4 h-4 rounded flex items-center justify-center font-mono text-[9px] font-bold flex-shrink-0 mt-0.5"
                    style={{ background: 'var(--accent)/10', color: 'var(--accent)' }}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-medium truncate" style={{ color: 'var(--text)' }}>
                        {chunk.documentName}
                      </span>
                      {chunk.pageNumber && (
                        <span style={{ color: 'var(--muted)' }}>p.{chunk.pageNumber}</span>
                      )}
                      <span
                        className="ml-auto font-mono text-[9px]"
                        style={{ color: 'var(--accent)' }}
                      >
                        {(chunk.rerankScore ?? chunk.denseScore).toFixed(3)}
                      </span>
                    </div>
                    <div className="line-clamp-1" style={{ color: 'var(--muted)' }}>
                      {chunk.content}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Models */}
        <div className="flex items-center gap-4 mt-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
            Embedding: <span className="font-mono" style={{ color: 'var(--text)' }}>{trace.embeddingModel}</span>
          </span>
          <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
            LLM: <span className="font-mono" style={{ color: 'var(--text)' }}>{trace.generationModel}</span>
          </span>
          <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
            Total: <span className="font-mono" style={{ color: 'var(--text)' }}>{trace.totalLatencyMs}ms</span>
          </span>
        </div>
      </div>
    </div>
  );
}

