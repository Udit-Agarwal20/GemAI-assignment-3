import React from 'react';
import { TUTOR_MODE_LABELS, TUTOR_MODE_DESCRIPTIONS, type TutorMode } from '@/types';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ChevronDown, Sparkles, Lightbulb, Zap, Code2, GraduationCap, Baby } from 'lucide-react';

const MODE_ICONS: Record<TutorMode, React.ElementType> = {
  socratic: Lightbulb,
  deep_explanation: Sparkles,
  quick_answer: Zap,
  coding_tutor: Code2,
  exam_prep: GraduationCap,
  eli5: Baby,
};

const MODE_COLORS: Record<TutorMode, string> = {
  socratic: 'var(--accent)',
  deep_explanation: 'var(--teal)',
  quick_answer: 'var(--amber)',
  coding_tutor: 'var(--accent)',
  exam_prep: 'var(--teal)',
  eli5: 'var(--amber)',
};

interface TutorModeSelectorProps {
  value: TutorMode;
  onChange: (mode: TutorMode) => void;
}

export function TutorModeSelector({ value, onChange }: TutorModeSelectorProps) {
  const Icon = MODE_ICONS[value];

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors"
          style={{
            background: 'var(--elevated)',
            border: '1px solid var(--border)',
            color: 'var(--text)',
          }}
        >
          <Icon size={13} style={{ color: MODE_COLORS[value] }} />
          {TUTOR_MODE_LABELS[value]}
          <ChevronDown size={11} style={{ color: 'var(--muted)' }} />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="z-50 w-64 rounded-xl p-1.5 shadow-xl animate-fade-in-up"
          style={{
            background: 'var(--elevated)',
            border: '1px solid var(--border)',
          }}
          sideOffset={6}
        >
          <div className="px-3 py-1.5 mb-1">
            <p className="label" style={{ fontSize: '10px' }}>Tutor Mode</p>
          </div>
          {(Object.keys(TUTOR_MODE_LABELS) as TutorMode[]).map((mode) => {
            const ModeIcon = MODE_ICONS[mode];
            const isSelected = mode === value;
            return (
              <DropdownMenu.Item
                key={mode}
                onSelect={() => onChange(mode)}
                className="flex items-start gap-3 px-3 py-2 rounded-lg cursor-pointer outline-none transition-colors mb-0.5"
                style={{
                  background: isSelected ? 'var(--surface)' : 'transparent',
                  color: 'var(--text)',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) (e.currentTarget as HTMLElement).style.background = 'var(--surface)';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
              >
                <div
                  className="w-7 h-7 rounded flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{
                    background: isSelected ? `${MODE_COLORS[mode]}15` : 'var(--elevated)',
                  }}
                >
                  <ModeIcon size={14} style={{ color: MODE_COLORS[mode] }} />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium" style={{ color: isSelected ? MODE_COLORS[mode] : 'var(--text)' }}>
                    {TUTOR_MODE_LABELS[mode]}
                  </div>
                  <div className="text-[11px] mt-0.5" style={{ color: 'var(--muted)' }}>
                    {TUTOR_MODE_DESCRIPTIONS[mode]}
                  </div>
                </div>
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

