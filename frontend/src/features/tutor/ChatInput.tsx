import React, { useState, useRef, useCallback } from 'react';
import { Send, Square, Paperclip, Mic } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (message: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
}

export function ChatInput({ onSend, onStop, isStreaming, disabled }: ChatInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    adjustHeight();
  };

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isStreaming) {
        onStop();
      } else {
        handleSubmit();
      }
    }
  };

  return (
    <div
      className="flex-shrink-0 px-4 pb-4 pt-2"
      style={{ background: 'var(--bg)' }}
    >
      <div
        className="max-w-3xl mx-auto rounded-xl transition-all"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        }}
        onFocus={(e) => {
          (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-subtle)';
        }}
        onBlur={(e) => {
          (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
        }}
      >
        {/* Attachment area (placeholder) */}
        <div className="flex items-start gap-3 px-4 pt-3 pb-2">
          <textarea
            ref={textareaRef}
            className="flex-1 bg-transparent outline-none resize-none text-sm leading-relaxed min-h-[44px] max-h-[200px]"
            style={{
              color: 'var(--text)',
              fontFamily: 'Inter, sans-serif',
            }}
            placeholder={
              disabled
                ? 'Select or create a workspace to start chatting...'
                : isStreaming
                ? 'Generating response... (Enter to stop)'
                : 'Ask anything — SYNAPSE will search your knowledge base...'
            }
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            aria-label="Chat input"
            rows={1}
          />
        </div>

        {/* Footer toolbar */}
        <div
          className="flex items-center justify-between px-3 pb-2.5"
        >
          <div className="flex items-center gap-1">
            <button
              className="btn-icon btn-ghost btn-sm"
              title="Attach file"
              aria-label="Attach file"
              disabled={disabled}
            >
              <Paperclip size={15} style={{ color: 'var(--muted)' }} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
              {isStreaming ? '' : 'Shift+Enter for newline'}
            </span>

            {isStreaming ? (
              <button
                className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all"
                style={{
                  background: 'var(--error)/10',
                  border: '1px solid var(--error)/30',
                  color: 'var(--error)',
                }}
                onClick={onStop}
                aria-label="Stop generation"
              >
                <Square size={12} fill="currentColor" />
                Stop
              </button>
            ) : (
              <button
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all',
                  (!value.trim() || disabled) && 'opacity-40 cursor-not-allowed'
                )}
                style={{
                  background: value.trim() && !disabled ? 'var(--accent)' : 'var(--elevated)',
                  color: value.trim() && !disabled ? 'var(--bg)' : 'var(--muted)',
                }}
                onClick={handleSubmit}
                disabled={!value.trim() || disabled}
                aria-label="Send message"
              >
                <Send size={13} />
                Send
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <p
        className="text-center text-[11px] mt-2"
        style={{ color: 'var(--muted)', opacity: 0.6 }}
      >
        Responses are grounded in your uploaded documents.
        {' '}Always verify critical information from primary sources.
      </p>
    </div>
  );
}

