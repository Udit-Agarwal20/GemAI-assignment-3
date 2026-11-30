import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import type { Message, Citation } from '@/types';
import {
  Copy, Check, RefreshCw, ThumbsUp, ThumbsDown,
  BookMarked, FileText, ChevronDown, ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface MessageBubbleProps {
  message: Message;
  isLast: boolean;
  isStreaming: boolean;
  onRegenerate: () => void;
  onFollowUp: (question: string) => void;
}

export function MessageBubble({
  message,
  isLast,
  isStreaming,
  onRegenerate,
  onFollowUp,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [citationsOpen, setCitationsOpen] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end animate-fade-in-up">
        <div
          className="max-w-[75%] px-4 py-3 rounded-xl text-sm"
          style={{
            background: 'var(--elevated)',
            border: '1px solid var(--border)',
            color: 'var(--text)',
          }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  // Assistant message
  return (
    <div className="animate-fade-in-up space-y-2">
      {/* Thinking indicator */}
      {isStreaming && !message.content && (
        <div className="flex items-center gap-2 px-1">
          <div className="flex gap-1">
            <div className="thinking-dot" />
            <div className="thinking-dot" />
            <div className="thinking-dot" />
          </div>
          <span className="text-xs" style={{ color: 'var(--muted)' }}>Thinking...</span>
        </div>
      )}

      {/* Message content */}
      {message.content && (
        <div className="markdown-content">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              code({ node, className, children, ...props }) {
                const isInline = !className;
                if (isInline) {
                  return (
                    <code
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        background: 'var(--elevated)',
                        color: 'var(--accent)',
                        fontFamily: 'JetBrains Mono, monospace',
                      }}
                      {...props}
                    >
                      {children}
                    </code>
                  );
                }
                return (
                  <div className="relative group my-3">
                    <pre
                      className="rounded-lg p-4 overflow-x-auto text-xs"
                      style={{
                        background: 'var(--elevated)',
                        border: '1px solid var(--border)',
                        fontFamily: 'JetBrains Mono, monospace',
                        color: 'var(--text)',
                      }}
                    >
                      <code className={className} {...props}>{children}</code>
                    </pre>
                    <button
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity btn-icon"
                      style={{ background: 'var(--border)' }}
                      onClick={() => {
                        navigator.clipboard.writeText(String(children));
                        toast.success('Code copied');
                      }}
                      title="Copy code"
                    >
                      <Copy size={12} style={{ color: 'var(--muted)' }} />
                    </button>
                  </div>
                );
              },
            }}
          >
            {message.content}
          </ReactMarkdown>

          {/* Streaming cursor */}
          {isStreaming && (
            <span
              className="inline-block w-0.5 h-4 ml-0.5 animate-pulse align-middle"
              style={{ background: 'var(--accent)' }}
            />
          )}
        </div>
      )}

      {/* Error state */}
      {message.status === 'error' && (
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
          style={{ background: 'var(--error)/10', border: '1px solid var(--error)/20', color: 'var(--error)' }}
        >
          {message.content}
        </div>
      )}

      {/* Citations */}
      {message.citations && message.citations.length > 0 && (
        <div>
          <button
            className="flex items-center gap-1.5 text-xs transition-colors mb-1"
            style={{ color: 'var(--muted)' }}
            onClick={() => setCitationsOpen(!citationsOpen)}
          >
            {citationsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            <FileText size={12} />
            {message.citations.length} source{message.citations.length !== 1 ? 's' : ''}
          </button>
          {citationsOpen && (
            <div className="space-y-1.5 mt-1">
              {message.citations.map((citation, i) => (
                <CitationCard key={citation.id || i} citation={citation} index={i + 1} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Follow-up suggestions */}
      {!isStreaming && message.followUpQuestions && message.followUpQuestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {message.followUpQuestions.map((q, i) => (
            <button
              key={i}
              className="text-xs px-3 py-1.5 rounded-full transition-all"
              style={{
                background: 'var(--elevated)',
                border: '1px solid var(--border)',
                color: 'var(--muted)',
              }}
              onClick={() => onFollowUp(q)}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)';
                (e.currentTarget as HTMLElement).style.color = 'var(--accent)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                (e.currentTarget as HTMLElement).style.color = 'var(--muted)';
              }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Action toolbar (only for completed assistant messages) */}
      {!isStreaming && message.role === 'assistant' && message.status === 'complete' && (
        <div className="flex items-center gap-1 pt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            className="btn-icon btn-ghost btn-sm"
            onClick={handleCopy}
            title="Copy"
            aria-label="Copy message"
          >
            {copied ? (
              <Check size={13} style={{ color: 'var(--accent)' }} />
            ) : (
              <Copy size={13} style={{ color: 'var(--muted)' }} />
            )}
          </button>
          {isLast && (
            <button
              className="btn-icon btn-ghost btn-sm"
              onClick={onRegenerate}
              title="Regenerate"
              aria-label="Regenerate response"
            >
              <RefreshCw size={13} style={{ color: 'var(--muted)' }} />
            </button>
          )}
          <button
            className="btn-icon btn-ghost btn-sm"
            title="Good response"
            aria-label="Good response"
          >
            <ThumbsUp size={13} style={{ color: 'var(--muted)' }} />
          </button>
          <button
            className="btn-icon btn-ghost btn-sm"
            title="Bad response"
            aria-label="Bad response"
          >
            <ThumbsDown size={13} style={{ color: 'var(--muted)' }} />
          </button>
          <button
            className="btn-icon btn-ghost btn-sm"
            title="Save as note"
            aria-label="Save as note"
          >
            <BookMarked size={13} style={{ color: 'var(--muted)' }} />
          </button>
        </div>
      )}
    </div>
  );
}

function CitationCard({ citation, index }: { citation: Citation; index: number }) {
  return (
    <div
      className="flex items-start gap-2.5 px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors"
      style={{
        background: 'var(--elevated)',
        border: '1px solid var(--border)',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--teal)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
      }}
    >
      <span
        className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 font-mono text-[10px] font-semibold mt-0.5"
        style={{ background: 'var(--teal)/15', color: 'var(--teal)' }}
      >
        {index}
      </span>
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate" style={{ color: 'var(--text)' }}>
          {citation.documentName}
          {citation.pageNumber && (
            <span style={{ color: 'var(--muted)' }}> · p.{citation.pageNumber}</span>
          )}
        </div>
        <div className="mt-0.5 line-clamp-2" style={{ color: 'var(--muted)' }}>
          {citation.excerpt}
        </div>
      </div>
    </div>
  );
}

