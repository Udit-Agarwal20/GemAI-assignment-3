import React, { useState } from 'react';
import { Map, CheckCircle2, Circle, Lock, ArrowRight } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { useGetMasteryQuery } from '@/store/api/apiSlice';

export default function RoadmapPage() {
  const { activeWorkspaceId } = useAppSelector((s) => s.ui);
  const { data: mastery = [] } = useGetMasteryQuery(activeWorkspaceId!, { skip: !activeWorkspaceId });

  const roadmapItems = mastery.length > 0
    ? mastery.map((t, i) => ({
        id: t.topicId,
        label: t.topicName,
        score: t.score,
        status: t.score >= 80 ? 'completed' : t.score > 0 ? 'active' : i === 0 ? 'active' : 'locked',
        nextReview: t.nextReviewAt,
      }))
    : [];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div>
          <h1 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>Learning Roadmap</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>Your personalized path based on mastery and prerequisites</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {roadmapItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4" style={{ background: 'var(--elevated)' }}>
              <Map size={24} style={{ color: 'var(--muted)' }} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>No roadmap yet</p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>Complete practice sessions to build your personalized learning roadmap</p>
          </div>
        ) : (
          <div className="max-w-lg mx-auto">
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-5 top-0 bottom-0 w-px" style={{ background: 'var(--border)' }} />
              <div className="space-y-4">
                {roadmapItems.map((item, i) => {
                  const Icon = item.status === 'completed' ? CheckCircle2 : item.status === 'active' ? Circle : Lock;
                  const color = item.status === 'completed' ? 'var(--success)' : item.status === 'active' ? 'var(--accent)' : 'var(--muted)';
                  return (
                    <div key={item.id} className="flex items-start gap-4 pl-1">
                      <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center z-10"
                        style={{ background: 'var(--surface)', border: `2px solid ${color}` }}>
                        <Icon size={15} style={{ color }} />
                      </div>
                      <div className="flex-1 rounded-xl p-4 transition-all"
                        style={{ background: 'var(--surface)', border: `1px solid ${item.status === 'active' ? 'rgba(199,245,138,0.3)' : 'var(--border)'}` }}>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium" style={{ color: item.status === 'locked' ? 'var(--muted)' : 'var(--text)' }}>{item.label}</span>
                          {item.score > 0 && (
                            <span className="text-xs font-mono font-semibold" style={{ color: 'var(--accent)' }}>{item.score}%</span>
                          )}
                        </div>
                        {item.status === 'active' && (
                          <div className="mt-2">
                            <div className="h-1.5 rounded-full" style={{ background: 'var(--elevated)' }}>
                              <div className="h-full rounded-full" style={{ width: `${item.score}%`, background: 'var(--accent)' }} />
                            </div>
                          </div>
                        )}
                        {item.nextReview && item.status === 'completed' && (
                          <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                            Next review: {new Date(item.nextReview).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

