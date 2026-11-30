import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setCommandPaletteOpen, setActiveModule } from '@/store/slices/uiSlice';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Search, MessageSquare, Library, FlaskConical,
  Network, Map, BarChart3, BookOpen, Settings,
  Plus, FileText, Zap,
} from 'lucide-react';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ElementType;
  action: () => void;
  group: string;
}

export function CommandPalette() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const open = useAppSelector((s) => s.ui.commandPaletteOpen);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allCommands: CommandItem[] = [
    {
      id: 'new-conversation',
      label: 'New Conversation',
      icon: Plus,
      action: () => { navigate('/workspace/tutor'); },
      group: 'Actions',
    },
    {
      id: 'go-tutor',
      label: 'AI Tutor',
      description: 'Chat with your knowledge base',
      icon: MessageSquare,
      action: () => { dispatch(setActiveModule('tutor')); navigate('/workspace/tutor'); },
      group: 'Navigate',
    },
    {
      id: 'go-knowledge',
      label: 'Knowledge Library',
      description: 'Manage and search documents',
      icon: Library,
      action: () => { dispatch(setActiveModule('knowledge')); navigate('/workspace/knowledge'); },
      group: 'Navigate',
    },
    {
      id: 'go-practice',
      label: 'Practice Lab',
      description: 'Quizzes and flashcards',
      icon: FlaskConical,
      action: () => { dispatch(setActiveModule('practice')); navigate('/workspace/practice'); },
      group: 'Navigate',
    },
    {
      id: 'go-concepts',
      label: 'Concept Atlas',
      description: 'Explore knowledge graph',
      icon: Network,
      action: () => { dispatch(setActiveModule('concepts')); navigate('/workspace/concepts'); },
      group: 'Navigate',
    },
    {
      id: 'go-roadmap',
      label: 'Learning Roadmap',
      description: 'Your personalized learning path',
      icon: Map,
      action: () => { dispatch(setActiveModule('roadmap')); navigate('/workspace/roadmap'); },
      group: 'Navigate',
    },
    {
      id: 'go-progress',
      label: 'Progress',
      description: 'Analytics and performance',
      icon: BarChart3,
      action: () => { dispatch(setActiveModule('progress')); navigate('/workspace/progress'); },
      group: 'Navigate',
    },
    {
      id: 'go-notes',
      label: 'Study Notes',
      description: 'Your saved notes',
      icon: BookOpen,
      action: () => { dispatch(setActiveModule('notes')); navigate('/workspace/notes'); },
      group: 'Navigate',
    },
    {
      id: 'go-settings',
      label: 'Settings',
      icon: Settings,
      action: () => { dispatch(setActiveModule('settings')); navigate('/workspace/settings'); },
      group: 'Navigate',
    },
  ];

  const filtered = allCommands.filter((cmd) =>
    !query || cmd.label.toLowerCase().includes(query.toLowerCase()) ||
    cmd.description?.toLowerCase().includes(query.toLowerCase())
  );

  // Group commands
  const groups: Record<string, CommandItem[]> = {};
  filtered.forEach((cmd) => {
    if (!groups[cmd.group]) groups[cmd.group] = [];
    groups[cmd.group].push(cmd);
  });

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
    }
  }, [open]);

  const handleSelect = (item: CommandItem) => {
    item.action();
    dispatch(setCommandPaletteOpen(false));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) handleSelect(filtered[selectedIndex]);
    } else if (e.key === 'Escape') {
      dispatch(setCommandPaletteOpen(false));
    }
  };

  let globalIndex = 0;

  return (
    <Dialog.Root open={open} onOpenChange={(o) => dispatch(setCommandPaletteOpen(o))}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
        />
        <Dialog.Content
          className="fixed left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/3 z-50 w-full max-w-lg rounded-xl shadow-2xl animate-fade-in-up"
          style={{
            background: 'var(--elevated)',
            border: '1px solid var(--border)',
          }}
          aria-label="Command palette"
          onKeyDown={handleKeyDown}
        >
          <Dialog.Title className="sr-only">Command Palette</Dialog.Title>

          {/* Search input */}
          <div
            className="flex items-center gap-3 px-4 py-3 border-b"
            style={{ borderColor: 'var(--border)' }}
          >
            <Search size={16} style={{ color: 'var(--muted)' }} />
            <input
              ref={inputRef}
              className="flex-1 bg-transparent outline-none text-sm"
              style={{ color: 'var(--text)' }}
              placeholder="Search commands, navigate, or ask anything..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <kbd
              className="text-[10px] px-1.5 py-0.5 rounded font-mono"
              style={{ background: 'var(--border)', color: 'var(--muted)' }}
            >
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div className="max-h-[320px] overflow-y-auto p-2">
            {filtered.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm" style={{ color: 'var(--muted)' }}>No results for "{query}"</p>
              </div>
            ) : (
              Object.entries(groups).map(([group, items]) => (
                <div key={group} className="mb-2">
                  <p
                    className="label px-3 py-1"
                    style={{ color: 'var(--muted)', fontSize: '10px' }}
                  >
                    {group}
                  </p>
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isSelected = globalIndex++ === selectedIndex;
                    return (
                      <button
                        key={item.id}
                        className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-left transition-colors"
                        style={{
                          background: isSelected ? 'var(--surface)' : 'transparent',
                          color: 'var(--text)',
                        }}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => {
                          // Find item's global index and update
                        }}
                      >
                        <div
                          className="w-7 h-7 rounded flex items-center justify-center flex-shrink-0"
                          style={{ background: 'var(--surface)' }}
                        >
                          <Icon size={14} style={{ color: 'var(--accent)' }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium">{item.label}</div>
                          {item.description && (
                            <div className="text-xs" style={{ color: 'var(--muted)' }}>
                              {item.description}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div
            className="flex items-center gap-4 px-4 py-2 border-t text-[11px]"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          >
            <span className="flex items-center gap-1">
              <kbd className="font-mono px-1 rounded" style={{ background: 'var(--border)' }}>↑↓</kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="font-mono px-1 rounded" style={{ background: 'var(--border)' }}>↵</kbd>
              Select
            </span>
            <span className="flex items-center gap-1">
              <kbd className="font-mono px-1 rounded" style={{ background: 'var(--border)' }}>Esc</kbd>
              Close
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

