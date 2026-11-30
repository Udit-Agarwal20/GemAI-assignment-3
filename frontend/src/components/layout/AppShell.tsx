import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setCommandPaletteOpen } from '@/store/slices/uiSlice';
import { Sidebar } from './Sidebar';
import { RightPanel } from './RightPanel';
import { CommandPalette } from '@/components/shared/CommandPalette';
import { cn } from '@/lib/utils';

export function AppShell() {
  const dispatch = useAppDispatch();
  const { sidebarCollapsed, rightPanelOpen } = useAppSelector((s) => s.ui);

  // Global keyboard shortcut for command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        dispatch(setCommandPaletteOpen(true));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch]);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main
        className={cn(
          'flex-1 flex flex-col min-w-0 overflow-hidden transition-all duration-300',
        )}
        style={{ background: 'var(--bg)' }}
      >
        <Outlet />
      </main>

      {/* Right Contextual Panel */}
      {rightPanelOpen && (
        <RightPanel />
      )}

      {/* Command Palette */}
      <CommandPalette />
    </div>
  );
}

