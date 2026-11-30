import React from 'react';
import { ChevronDown, Plus, Check, Briefcase } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setActiveWorkspace } from '@/store/slices/uiSlice';
import { useGetWorkspacesQuery } from '@/store/api/apiSlice';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { truncate } from '@/lib/utils';

export function WorkspaceSwitcher() {
  const dispatch = useAppDispatch();
  const activeWorkspaceId = useAppSelector((s) => s.ui.activeWorkspaceId);
  const { data: workspaces = [] } = useGetWorkspacesQuery();

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);

  return (
    <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--border)' }}>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            className="flex items-center gap-2 w-full px-2 py-1.5 rounded transition-colors text-left"
            style={{ color: 'var(--text)' }}
            aria-label="Switch workspace"
          >
            <div
              className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--teal)', opacity: 0.8 }}
            >
              <Briefcase size={11} style={{ color: 'var(--bg)' }} />
            </div>
            <span className="text-xs font-medium flex-1 min-w-0 truncate">
              {activeWorkspace ? truncate(activeWorkspace.name, 20) : 'Select Workspace'}
            </span>
            <ChevronDown size={12} style={{ color: 'var(--muted)' }} />
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="z-50 min-w-[200px] rounded-lg p-1 shadow-lg animate-fade-in"
            style={{
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
            }}
            sideOffset={4}
          >
            {workspaces.map((ws) => (
              <DropdownMenu.Item
                key={ws.id}
                className="flex items-center gap-2 px-3 py-2 rounded text-sm cursor-pointer outline-none transition-colors"
                style={{ color: 'var(--text)' }}
                onSelect={() => dispatch(setActiveWorkspace(ws.id))}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'var(--surface)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
              >
                <div
                  className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--teal)', opacity: 0.7 }}
                >
                  <Briefcase size={11} style={{ color: 'var(--bg)' }} />
                </div>
                <span className="flex-1 truncate">{ws.name}</span>
                {ws.id === activeWorkspaceId && (
                  <Check size={12} style={{ color: 'var(--accent)' }} />
                )}
              </DropdownMenu.Item>
            ))}

            <DropdownMenu.Separator
              className="my-1 h-px"
              style={{ background: 'var(--border)' }}
            />

            <DropdownMenu.Item
              className="flex items-center gap-2 px-3 py-2 rounded text-sm cursor-pointer outline-none transition-colors"
              style={{ color: 'var(--accent)' }}
              onSelect={() => {/* open create workspace dialog */}}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'var(--surface)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'transparent';
              }}
            >
              <Plus size={14} />
              New workspace
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}

