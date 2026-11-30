import React, { useState } from 'react';
import { useAppSelector } from '@/store/hooks';
import { useGetAnalyticsQuery, useGetMasteryQuery } from '@/store/api/apiSlice';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts';
import { TrendingUp, Target, BookOpen, Clock, Flame, Award } from 'lucide-react';

export default function ProgressPage() {
  const { activeWorkspaceId } = useAppSelector((s) => s.ui);
  const [days, setDays] = useState(30);

  const { data: analytics, isLoading } = useGetAnalyticsQuery(
    { workspaceId: activeWorkspaceId!, days },
    { skip: !activeWorkspaceId }
  );

  const { data: mastery = [] } = useGetMasteryQuery(activeWorkspaceId!, {
    skip: !activeWorkspaceId,
  });

  if (!activeWorkspaceId) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: 'var(--muted)' }}>Select a workspace to view progress.</p>
      </div>
    );
  }

  const stats = [
    {
      label: 'Study Sessions',
      value: analytics?.totalSessions ?? 0,
      icon: Clock,
      color: 'var(--accent)',
    },
    {
      label: 'Questions Attempted',
      value: analytics?.totalQuestionsAttempted ?? 0,
      icon: Target,
      color: 'var(--teal)',
    },
    {
      label: 'Accuracy Rate',
      value: `${((analytics?.overallAccuracy ?? 0) * 100).toFixed(0)}%`,
      icon: TrendingUp,
      color: 'var(--accent)',
    },
    {
      label: 'Topics Studied',
      value: analytics?.topicsStudied ?? 0,
      icon: BookOpen,
      color: 'var(--teal)',
    },
    {
      label: 'Day Streak',
      value: analytics?.streakDays ?? 0,
      icon: Flame,
      color: 'var(--amber)',
    },
    {
      label: 'Revision Due',
      value: analytics?.revisionDue ?? 0,
      icon: Award,
      color: 'var(--error)',
    },
  ];

  const chartData = analytics?.dailyActivity.map((d) => ({
    date: new Date(d.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    questions: d.questionsAttempted,
    correct: d.correctAnswers,
    minutes: d.studyMinutes,
  })) ?? [];

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <h1 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
            Learning Progress
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
            Actual measured performance from your practice sessions
          </p>
        </div>
        <div className="flex items-center gap-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              className="px-3 py-1 rounded text-xs transition-colors"
              style={{
                background: days === d ? 'var(--accent)' : 'var(--elevated)',
                color: days === d ? 'var(--bg)' : 'var(--muted)',
                border: `1px solid ${days === d ? 'transparent' : 'var(--border)'}`,
              }}
              onClick={() => setDays(d)}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6">
        {/* Stats grid */}
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-xl p-4"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={14} style={{ color: stat.color }} />
                </div>
                <div
                  className="font-display text-2xl font-semibold mb-1"
                  style={{ color: 'var(--text)' }}
                >
                  {stat.value}
                </div>
                <div className="text-xs" style={{ color: 'var(--muted)' }}>{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Activity chart */}
        {chartData.length > 0 && (
          <div
            className="rounded-xl p-5"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <h2 className="font-display text-sm font-semibold mb-4" style={{ color: 'var(--text)' }}>
              Practice Activity
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: 'var(--muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    color: 'var(--text)',
                    fontSize: '12px',
                  }}
                  cursor={{ fill: 'rgba(199,245,138,0.05)' }}
                />
                <Bar dataKey="questions" fill="var(--border)" radius={[3, 3, 0, 0]} name="Attempted" />
                <Bar dataKey="correct" fill="var(--accent)" radius={[3, 3, 0, 0]} name="Correct" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Topic mastery */}
        {mastery.length > 0 && (
          <div
            className="rounded-xl p-5"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <h2 className="font-display text-sm font-semibold mb-4" style={{ color: 'var(--text)' }}>
              Topic Mastery
            </h2>
            <div className="space-y-3">
              {mastery.slice(0, 10).map((topic) => (
                <div key={topic.topicId}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium" style={{ color: 'var(--text)' }}>
                      {topic.topicName}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
                        {topic.questionsAttempted} attempts
                      </span>
                      <span className="text-xs font-mono font-semibold" style={{ color: 'var(--accent)' }}>
                        {topic.score}%
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: 'var(--elevated)' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${topic.score}%`,
                        background: topic.score >= 80
                          ? 'var(--accent)'
                          : topic.score >= 50
                          ? 'var(--amber)'
                          : 'var(--error)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isLoading && !analytics && (
          <div className="text-center py-16">
            <TrendingUp size={32} className="mx-auto mb-3" style={{ color: 'var(--muted)' }} />
            <p className="text-sm" style={{ color: 'var(--text)' }}>No practice data yet</p>
            <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
              Complete practice sessions to see your analytics here
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

