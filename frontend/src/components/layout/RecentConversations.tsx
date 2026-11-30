import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import type { Conversation } from '@/types';
import { truncate, formatRelativeTime } from '@/lib/utils';
import { TUTOR_MODE_LABELS } from '@/types';
import { useAppDispatch } from '@/store/hooks';
import { setActiveConversation } from '@/store/slices/uiSlice';

interface RecentConversationsProps {
  conversations: Conversation[];
}

export function RecentConversations({ conversations }: RecentConversationsProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  return (
    <div>
      <p className="label px-3 py-1 mb-1">Recent</p>
      {conversations.map((conv) => (
        <button
          key={conv.id}
          onClick={() => {
            dispatch(setActiveConversation(conv.id));
            navigate(`/workspace/tutor/${conv.id}`);
          }}
          className="sidebar-item w-full text-left group"
        >
          <MessageSquare size={14} className="flex-shrink-0" style={{ color: 'var(--muted)' }} />
          <div className="flex-1 min-w-0">
            <div className="text-xs truncate" style={{ color: 'var(--text)' }}>
              {truncate(conv.title, 24)}
            </div>
            <div className="text-[10px]" style={{ color: 'var(--muted)' }}>
              {TUTOR_MODE_LABELS[conv.tutorMode]} · {formatRelativeTime(conv.updatedAt)}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

