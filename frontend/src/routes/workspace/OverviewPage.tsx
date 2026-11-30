import React, { useState } from 'react';
import { useAppSelector } from '@/store/hooks';
import { useGetWorkspacesQuery, useGetDocumentsQuery, useGetConversationsQuery, useGetMasteryQuery } from '@/store/api/apiSlice';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Library, FlaskConical, TrendingUp, ArrowRight, Zap, BookOpen, Target } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

export default function OverviewPage() {
  const navigate = useNavigate();
  const { activeWorkspaceId } = useAppSelector((s) => s.ui);

  const { data: workspaces = [] } = useGetWorkspacesQuery();
  const { data: docsData } = useGetDocumentsQuery(
    { workspaceId: activeWorkspaceId! },
    { skip: !activeWorkspaceId }
  );
  const { data: conversationsData } = useGetConversationsQuery(
    { workspaceId: activeWorkspaceId! },
    { skip: !activeWorkspaceId }
  );
  const { data: mastery = [] } = useGetMasteryQuery(activeWorkspaceId!, {
    skip: !activeWorkspaceId,
  });

  const workspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const recentConversations = conversationsData?.items.slice(0, 3) ?? [];
  const topMastery = [...mastery].sort((a, b) => b.score - a.score).slice(0, 3);

  const quickActions = [
    {
      label: 'Start Learning',
      description: 'Chat with your knowledge base',
      icon: MessageSquare,
      color: 'var(--accent)',
      path: '/workspace/tutor',
    },
    {
      label: 'Upload Documents',
      description: 'Add materials to your library',
      icon: Library,
      color: 'var(--teal)',
      path: '/workspace/knowledge',
    },
    {
      label: 'Practice',
      description: 'Test your knowledge',
      icon: FlaskConical,
      color: 'var(--amber)',
      path: '/workspace/practice',
    },
  ];

  if (!activeWorkspaceId) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center max-w-sm">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'var(--accent)' }}
          >
            <Zap size={28} style={{ color: 'var(--bg)' }} />
          </div>
          <h2 className="font-display text-xl font-semibold mb-2" style={{ color: 'var(--text)' }}>
            Welcome to SYNAPSE AI
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
            Create a workspace to start building your personalized knowledge base and AI tutor.
          </p>
          <button className="btn-primary btn-lg">
            Create Workspace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div
        className="px-6 py-5 border-b flex-shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <h1 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
          {workspace?.name ?? 'Overview'}
        </h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
          Your learning workspace
        </p>
      </div>

      <div className="flex-1 p-6 space-y-6">
        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Documents', value: docsData?.total ?? 0, icon: Library, color: 'var(--teal)' },
            { label: 'Conversations', value: conversationsData?.total ?? 0, icon: MessageSquare, color: 'var(--accent)' },
            { label: 'Topics Tracked', value: mastery.length, icon: Target, color: 'var(--amber)' },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="rounded-xl p-4"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                <Icon size={16} className="mb-2" style={{ color: s.color }} />
                <div className="font-display text-2xl font-semibold" style={{ color: 'var(--text)' }}>
                  {s.value}
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{s.label}</div>
              </div>
            );
          })}
        </div>

        {/* Quick actions */}
        <div>
          <p className="label mb-3">Quick Actions</p>
          <div className="grid grid-cols-3 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  className="rounded-xl p-4 text-left transition-all group"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                  onClick={() => navigate(action.path)}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = action.color + '40';
                    (e.currentTarget as HTMLElement).style.background = `${action.color}08`;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                    (e.currentTarget as HTMLElement).style.background = 'var(--surface)';
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                    style={{ background: `${action.color}15` }}
                  >
                    <Icon size={18} style={{ color: action.color }} />
                  </div>
                  <div className="font-medium text-sm mb-0.5" style={{ color: 'var(--text)' }}>
                    {action.label}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--muted)' }}>
                    {action.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent conversations */}
        {recentConversations.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="label">Recent Conversations</p>
              <button
                className="text-xs"
                style={{ color: 'var(--accent)' }}
                onClick={() => navigate('/workspace/tutor')}
              >
                View all
              </button>
            </div>
            <div className="space-y-2">
              {recentConversations.map((conv) => (
                <button
                  key={conv.id}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-left transition-all"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                  onClick={() => navigate(`/workspace/tutor/${conv.id}`)}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)20';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                  }}
                >
                  <MessageSquare size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>
                      {conv.title}
                    </div>
                    {conv.lastMessage && (
                      <div className="text-xs truncate mt-0.5" style={{ color: 'var(--muted)' }}>
                        {conv.lastMessage}
                      </div>
                    )}
                  </div>
                  <div className="text-xs flex-shrink-0" style={{ color: 'var(--muted)' }}>
                    {formatRelativeTime(conv.updatedAt)}
                  </div>
                  <ArrowRight size={13} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mastery overview */}
        {topMastery.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="label">Top Mastery Topics</p>
              <button
                className="text-xs"
                style={{ color: 'var(--accent)' }}
                onClick={() => navigate('/workspace/progress')}
              >
                Full report
              </button>
            </div>
            <div className="space-y-2.5">
              {topMastery.map((topic) => (
                <div key={topic.topicId}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm" style={{ color: 'var(--text)' }}>{topic.topicName}</span>
                    <span className="text-xs font-mono font-semibold" style={{ color: 'var(--accent)' }}>
                      {topic.score}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: 'var(--elevated)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${topic.score}%`, background: 'var(--accent)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

