import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setActiveConversation, setActiveModule } from '@/store/slices/uiSlice';
import {
  useGetConversationQuery,
  useGetMessagesQuery,
  useCreateConversationMutation,
} from '@/store/api/apiSlice';
import { TutorModeSelector } from '@/features/tutor/TutorModeSelector';
import { ChatMessages } from '@/features/tutor/ChatMessages';
import { ChatInput } from '@/features/tutor/ChatInput';
import { RAGInspector } from '@/features/tutor/RAGInspector';
import type { Message, TutorMode, KnowledgeScope, Citation, RAGTrace } from '@/types';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';
import { ChevronDown, Cpu } from 'lucide-react';

export default function TutorPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { conversationId } = useParams();
  const { activeWorkspaceId, activeConversationId } = useAppSelector((s) => s.ui);

  const [tutorMode, setTutorMode] = useState<TutorMode>('socratic');
  const [knowledgeScope, setKnowledgeScope] = useState<KnowledgeScope>('hybrid');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamController, setStreamController] = useState<AbortController | null>(null);
  const [inspectorTrace, setInspectorTrace] = useState<RAGTrace | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [createConversation] = useCreateConversationMutation();

  const resolvedConvId = conversationId || activeConversationId;

  const { data: existingConversation } = useGetConversationQuery(resolvedConvId!, {
    skip: !resolvedConvId,
  });

  const { data: existingMessages } = useGetMessagesQuery(resolvedConvId!, {
    skip: !resolvedConvId,
  });

  useEffect(() => {
    if (conversationId) {
      dispatch(setActiveConversation(conversationId));
      dispatch(setActiveModule('tutor'));
    }
  }, [conversationId, dispatch]);

  useEffect(() => {
    if (existingMessages) {
      setMessages(existingMessages);
    }
  }, [existingMessages]);

  useEffect(() => {
    if (existingConversation) {
      setTutorMode(existingConversation.tutorMode);
      setKnowledgeScope(existingConversation.knowledgeScope);
    }
  }, [existingConversation]);

  const handleSend = useCallback(async (content: string) => {
    if (!content.trim() || isStreaming) return;

    // Create conversation if none exists
    let convId = resolvedConvId;
    if (!convId && activeWorkspaceId) {
      try {
        const conv = await createConversation({
          workspaceId: activeWorkspaceId,
          title: content.slice(0, 60),
          tutorMode,
          knowledgeScope,
        }).unwrap();
        convId = conv.id;
        dispatch(setActiveConversation(conv.id));
        navigate(`/workspace/tutor/${conv.id}`, { replace: true });
      } catch {
        toast.error('Failed to create conversation');
        return;
      }
    }

    if (!convId) {
      toast.error('No workspace selected. Please create a workspace first.');
      return;
    }

    // Add user message immediately
    const userMessage: Message = {
      id: generateId(),
      conversationId: convId,
      role: 'user',
      content,
      status: 'complete',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Add assistant placeholder
    const assistantId = generateId();
    const assistantMessage: Message = {
      id: assistantId,
      conversationId: convId,
      role: 'assistant',
      content: '',
      status: 'streaming',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setIsStreaming(true);

    const controller = new AbortController();
    setStreamController(controller);

    try {
      const token = localStorage.getItem('synapse-token');
      const response = await fetch(`/api/v1/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          conversation_id: convId,
          message: content,
          tutor_mode: tutorMode,
          knowledge_scope: knowledgeScope,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No response body');

      let buffer = '';
      let accumulatedContent = '';
      let citations: Citation[] = [];
      let followUps: string[] = [];
      let trace: RAGTrace | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr || jsonStr === '[DONE]') continue;

          try {
            const chunk = JSON.parse(jsonStr);
            if (chunk.type === 'token') {
              accumulatedContent += chunk.content || '';
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: accumulatedContent, status: 'streaming' }
                    : m
                )
              );
            } else if (chunk.type === 'citation') {
              citations = chunk.citations || [];
            } else if (chunk.type === 'follow_up') {
              followUps = chunk.followUpQuestions || [];
            } else if (chunk.type === 'trace') {
              trace = chunk.trace;
              setInspectorTrace(trace);
            } else if (chunk.type === 'done') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        content: accumulatedContent,
                        status: 'complete',
                        citations,
                        followUpQuestions: followUps,
                        ragTrace: trace || undefined,
                      }
                    : m
                )
              );
            } else if (chunk.type === 'error') {
              throw new Error(chunk.error || 'Stream error');
            }
          } catch (parseErr) {
            // ignore parse errors for incomplete chunks
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        // User cancelled — mark as complete
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, status: 'complete' } : m
          )
        );
      } else {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, status: 'error', content: `Error: ${errorMessage}` }
              : m
          )
        );
        toast.error('Failed to get response. Please try again.');
      }
    } finally {
      setIsStreaming(false);
      setStreamController(null);
    }
  }, [resolvedConvId, activeWorkspaceId, isStreaming, tutorMode, knowledgeScope, createConversation, dispatch, navigate]);

  const handleStop = () => {
    streamController?.abort();
  };

  const handleRegenerate = useCallback(() => {
    // Find last user message and resend
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      setMessages((prev) => prev.slice(0, -1)); // remove last assistant message
      handleSend(lastUser.content);
    }
  }, [messages, handleSend]);

  const isNewChat = messages.length === 0;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b flex-shrink-0"
        style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}
      >
        <div className="flex items-center gap-3">
          <TutorModeSelector value={tutorMode} onChange={setTutorMode} />

          {/* Knowledge scope toggle */}
          <div
            className="flex items-center rounded px-2 py-1 gap-2"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
          >
            <Cpu size={12} style={{ color: 'var(--muted)' }} />
            <select
              className="bg-transparent outline-none text-xs cursor-pointer"
              style={{ color: 'var(--muted)' }}
              value={knowledgeScope}
              onChange={(e) => setKnowledgeScope(e.target.value as KnowledgeScope)}
            >
              <option value="hybrid">Hybrid Knowledge</option>
              <option value="knowledge_only">Knowledge Only</option>
            </select>
          </div>
        </div>

        {/* RAG Inspector toggle */}
        {inspectorTrace && (
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors"
            style={{
              background: inspectorOpen ? 'rgba(199, 245, 138, 0.1)' : 'var(--elevated)',
              border: `1px solid ${inspectorOpen ? 'rgba(199,245,138,0.3)' : 'var(--border)'}`,
              color: inspectorOpen ? 'var(--accent)' : 'var(--muted)',
            }}
            onClick={() => setInspectorOpen(!inspectorOpen)}
          >
            <ChevronDown size={12} style={{ transform: inspectorOpen ? 'rotate(180deg)' : 'none' }} />
            RAG Inspector
          </button>
        )}
      </div>

      {/* RAG Inspector (collapsible) */}
      {inspectorOpen && inspectorTrace && (
        <RAGInspector trace={inspectorTrace} onClose={() => setInspectorOpen(false)} />
      )}

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-h-0">
        {isNewChat ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-md px-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
              >
                <span className="text-2xl">⚡</span>
              </div>
              <h2
                className="font-display text-xl font-semibold mb-2"
                style={{ color: 'var(--text)' }}
              >
                Start learning
              </h2>
              <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
                Ask anything. SYNAPSE will search your knowledge base and provide
                grounded, cited answers with Socratic guidance.
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {[
                  'Explain this concept in simple terms',
                  'What are the key ideas in my notes?',
                  'Give me practice questions',
                  'Help me understand this step by step',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    className="px-3 py-1.5 rounded text-xs transition-colors"
                    style={{
                      background: 'var(--elevated)',
                      border: '1px solid var(--border)',
                      color: 'var(--muted)',
                    }}
                    onClick={() => handleSend(suggestion)}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)';
                      (e.currentTarget as HTMLElement).style.color = 'var(--accent)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                      (e.currentTarget as HTMLElement).style.color = 'var(--muted)';
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <ChatMessages
            messages={messages}
            isStreaming={isStreaming}
            onRegenerate={handleRegenerate}
            onFollowUp={handleSend}
          />
        )}

        <ChatInput
          onSend={handleSend}
          onStop={handleStop}
          isStreaming={isStreaming}
          disabled={!activeWorkspaceId}
        />
      </div>
    </div>
  );
}

