import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { toggleSidebar, setActiveModule } from '@/store/slices/uiSlice';
import type { SidebarModule } from '@/types';
import {
  Home,
  MessageSquare,
  Library,
  FlaskConical,
  Network,
  Map,
  BarChart3,
  BookOpen,
  Settings,
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  SwitchCamera,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { RecentConversations } from './RecentConversations';
import { useGetConversationsQuery } from '@/store/api/apiSlice';

interface NavItem {
  id: SidebarModule;
  label: string;
  icon: React.ElementType;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: Home, path: '/workspace' },
  { id: 'tutor', label: 'AI Tutor', icon: MessageSquare, path: '/workspace/tutor' },
  { id: 'knowledge', label: 'Knowledge Library', icon: Library, path: '/workspace/knowledge' },
  { id: 'practice', label: 'Practice Lab', icon: FlaskConical, path: '/workspace/practice' },
  { id: 'concepts', label: 'Concept Atlas', icon: Network, path: '/workspace/concepts' },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Map, path: '/workspace/roadmap' },
  { id: 'progress', label: 'Progress', icon: BarChart3, path: '/workspace/progress' },
  { id: 'notes', label: 'Study Notes', icon: BookOpen, path: '/workspace/notes' },
];

export function Sidebar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarCollapsed, activeWorkspaceId } = useAppSelector((s) => s.ui);

  const { data: conversations } = useGetConversationsQuery(
    { workspaceId: activeWorkspaceId! },
    { skip: !activeWorkspaceId }
  );

  const handleNavClick = (item: NavItem) => {
    dispatch(setActiveModule(item.id));
    navigate(item.path);
  };

  const isActive = (path: string) => {
    if (path === '/workspace') return location.pathname === '/workspace';
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        'flex flex-col border-r transition-all duration-300 ease-out',
        sidebarCollapsed ? 'w-14' : 'w-60'
      )}
      style={{
        background: 'var(--sidebar)',
        borderColor: 'var(--border)',
        minHeight: '100vh',
      }}
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center border-b px-3',
          sidebarCollapsed ? 'justify-center py-3' : 'justify-between py-3'
        )}
        style={{ borderColor: 'var(--border)' }}
      >
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2">
            {/* SYNAPSE Logo */}
            <div
              className="w-7 h-7 rounded flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--accent)' }}
            >
              <Zap size={14} style={{ color: 'var(--bg)' }} strokeWidth={2.5} />
            </div>
            <span
              className="font-display font-semibold text-sm tracking-tight"
              style={{ color: 'var(--text)' }}
            >
              SYNAPSE
            </span>
          </div>
        )}
        {sidebarCollapsed && (
          <div
            className="w-7 h-7 rounded flex items-center justify-center"
            style={{ background: 'var(--accent)' }}
          >
            <Zap size={14} style={{ color: 'var(--bg)' }} strokeWidth={2.5} />
          </div>
        )}
        <button
          onClick={() => dispatch(toggleSidebar())}
          className={cn(
            'btn-icon transition-colors',
            sidebarCollapsed ? 'hidden' : 'flex'
          )}
          style={{ color: 'var(--muted)' }}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {/* Workspace Switcher */}
      {!sidebarCollapsed && <WorkspaceSwitcher />}

      {/* Search */}
      {!sidebarCollapsed && (
        <div className="px-3 py-2">
          <button
            className="flex items-center gap-2 w-full px-3 py-1.5 rounded text-sm transition-colors"
            style={{
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
              color: 'var(--muted)',
            }}
            onClick={() => {/* open search */}}
          >
            <Search size={13} />
            <span className="flex-1 text-left text-xs">Search...</span>
            <kbd
              className="text-[10px] px-1 rounded font-mono"
              style={{ background: 'var(--border)', color: 'var(--muted)' }}
            >
              ⌘K
            </kbd>
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5 hide-scrollbar">
        {/* New conversation button */}
        {!sidebarCollapsed && (
          <button
            className="flex items-center gap-2 w-full px-3 py-2 rounded text-xs font-medium mb-2 transition-all"
            style={{
              background: 'rgba(199, 245, 138, 0.08)',
              color: 'var(--accent)',
              border: '1px solid rgba(199, 245, 138, 0.2)',
            }}
            onClick={() => navigate('/workspace/tutor')}
          >
            <Plus size={14} />
            New Conversation
          </button>
        )}

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              className={cn(
                'sidebar-item w-full text-left',
                active && 'active',
                sidebarCollapsed && 'justify-center px-0'
              )}
              title={sidebarCollapsed ? item.label : undefined}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
            >
              <Icon
                size={16}
                className="flex-shrink-0"
                style={{ color: active ? 'var(--accent)' : 'var(--muted)' }}
              />
              {!sidebarCollapsed && (
                <span style={{ color: active ? 'var(--accent)' : 'var(--muted)' }}>
                  {item.label}
                </span>
              )}
            </button>
          );
        })}

        {/* Divider */}
        {!sidebarCollapsed && (
          <>
            <div className="divider my-2" />
            {/* Recent Conversations */}
            {conversations && conversations.items.length > 0 && (
              <RecentConversations conversations={conversations.items.slice(0, 5)} />
            )}
          </>
        )}
      </nav>

      {/* Bottom: Settings & Collapse toggle */}
      <div
        className={cn(
          'border-t px-2 py-2 space-y-0.5',
        )}
        style={{ borderColor: 'var(--border)' }}
      >
        <button
          onClick={() => navigate('/workspace/settings')}
          className={cn(
            'sidebar-item w-full text-left',
            isActive('/workspace/settings') && 'active',
            sidebarCollapsed && 'justify-center px-0'
          )}
          aria-label="Settings"
        >
          <Settings
            size={16}
            className="flex-shrink-0"
            style={{ color: isActive('/workspace/settings') ? 'var(--accent)' : 'var(--muted)' }}
          />
          {!sidebarCollapsed && (
            <span style={{ color: 'var(--muted)' }}>Settings</span>
          )}
        </button>

        {sidebarCollapsed && (
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="sidebar-item w-full justify-center px-0"
            aria-label="Expand sidebar"
          >
            <ChevronRight size={16} style={{ color: 'var(--muted)' }} />
          </button>
        )}
      </div>
    </aside>
  );
}

