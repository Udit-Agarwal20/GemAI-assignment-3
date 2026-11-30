import React from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { toggleRightPanel } from '@/store/slices/uiSlice';
import { X, BookOpen, FileText, Network, Target, ChevronRight } from 'lucide-react';

export function RightPanel() {
  const dispatch = useAppDispatch();
  const { activeModule, activeConversationId } = useAppSelector((s) => s.ui);

  return (
    <aside
      className="w-80 flex flex-col border-l animate-slide-in-right"
      style={{
        background: 'var(--sidebar)',
        borderColor: 'var(--border)',
        minHeight: '100vh',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        <span className="text-xs font-medium" style={{ color: 'var(--muted)' }}>
          {activeModule === 'tutor' ? 'Knowledge Sources' :
           activeModule === 'knowledge' ? 'Document Details' :
           activeModule === 'practice' ? 'Session Info' :
           activeModule === 'concepts' ? 'Concept Details' :
           'Context Panel'}
        </span>
        <button
          onClick={() => dispatch(toggleRightPanel())}
          className="btn-icon"
          aria-label="Close panel"
        >
          <X size={14} style={{ color: 'var(--muted)' }} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeModule === 'tutor' && activeConversationId && (
          <TutorContextPanel conversationId={activeConversationId} />
        )}
        {activeModule === 'tutor' && !activeConversationId && (
          <EmptyContextPanel message="Start a conversation to see retrieved knowledge sources." />
        )}
        {activeModule === 'knowledge' && (
          <KnowledgeContextPanel />
        )}
        {!['tutor', 'knowledge'].includes(activeModule) && (
          <EmptyContextPanel message="Select an item to see contextual information here." />
        )}
      </div>
    </aside>
  );
}

function EmptyContextPanel({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
        style={{ background: 'var(--elevated)' }}
      >
        <BookOpen size={18} style={{ color: 'var(--muted)' }} />
      </div>
      <p className="text-xs" style={{ color: 'var(--muted)' }}>{message}</p>
    </div>
  );
}

function TutorContextPanel({ conversationId }: { conversationId: string }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="label mb-2">Retrieved Sources</p>
        <div
          className="rounded-lg p-3 text-xs"
          style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
        >
          <p style={{ color: 'var(--muted)' }}>Sources from last response will appear here.</p>
        </div>
      </div>

      <div>
        <p className="label mb-2">Learning Objectives</p>
        <div className="space-y-1">
          {['Understand core concepts', 'Apply knowledge to problems'].map((obj, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
              <span className="text-xs" style={{ color: 'var(--muted)' }}>{obj}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="label mb-2">Suggested Next Steps</p>
        <div className="space-y-1">
          {['Practice with related exercises', 'Review concept map'].map((step, i) => (
            <button
              key={i}
              className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded text-xs transition-colors"
              style={{ color: 'var(--muted)' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--elevated)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <ChevronRight size={12} />
              {step}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function KnowledgeContextPanel() {
  return (
    <div className="space-y-4">
      <div>
        <p className="label mb-2">Document Stats</p>
        <div className="space-y-2">
          {[
            { label: 'Total Documents', value: '—' },
            { label: 'Indexed Chunks', value: '—' },
            { label: 'Embedding Model', value: '—' },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center justify-between">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>{stat.label}</span>
              <span className="text-xs font-mono" style={{ color: 'var(--text)' }}>{stat.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

