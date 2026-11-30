import React, { useEffect, useRef } from 'react';
import type { Message } from '@/types';
import { MessageBubble } from './MessageBubble';

interface ChatMessagesProps {
  messages: Message[];
  isStreaming: boolean;
  onRegenerate: () => void;
  onFollowUp: (question: string) => void;
}

export function ChatMessages({ messages, isStreaming, onRegenerate, onFollowUp }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        {messages.map((message, index) => (
          <MessageBubble
            key={message.id}
            message={message}
            isLast={index === messages.length - 1}
            isStreaming={isStreaming && index === messages.length - 1 && message.role === 'assistant'}
            onRegenerate={onRegenerate}
            onFollowUp={onFollowUp}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

