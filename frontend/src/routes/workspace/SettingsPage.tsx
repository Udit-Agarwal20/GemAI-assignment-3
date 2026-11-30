import React, { useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { toggleTheme } from '@/store/slices/uiSlice';
import { logout } from '@/store/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, User, Bell, Shield, Database, Cpu, LogOut } from 'lucide-react';

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { theme } = useAppSelector(s => s.ui);
  const { user } = useAppSelector(s => s.auth);
  const [activeSection, setActiveSection] = useState('appearance');

  const sections = [
    { id: 'appearance', label: 'Appearance', icon: Sun },
    { id: 'account', label: 'Account', icon: User },
    { id: 'ai', label: 'AI & Models', icon: Cpu },
    { id: 'data', label: 'Data & Privacy', icon: Shield },
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-48 border-r p-3 space-y-0.5" style={{ borderColor: 'var(--border)', background: 'var(--sidebar)' }}>
        <p className="label px-3 py-1 mb-1">Settings</p>
        {sections.map(s => {
          const Icon = s.icon;
          return (
            <button key={s.id} onClick={() => setActiveSection(s.id)}
              className={`sidebar-item w-full text-left ${activeSection === s.id ? 'active' : ''}`}>
              <Icon size={15} />
              <span className="text-xs">{s.label}</span>
            </button>
          );
        })}
        <div className="pt-4">
          <button onClick={handleLogout} className="sidebar-item w-full text-left">
            <LogOut size={15} style={{ color: 'var(--error)' }} />
            <span className="text-xs" style={{ color: 'var(--error)' }}>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 max-w-xl">
        {activeSection === 'appearance' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Appearance</h2>
              <div className="rounded-xl p-4 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>Theme</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>Switch between dark and light mode</p>
                  </div>
                  <button onClick={() => dispatch(toggleTheme())}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all"
                    style={{ background: 'var(--elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                    {theme === 'dark' ? <Moon size={15} style={{ color: 'var(--accent)' }} /> : <Sun size={15} style={{ color: 'var(--amber)' }} />}
                    <span className="text-sm capitalize">{theme}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'account' && (
          <div className="space-y-6">
            <h2 className="font-display text-base font-semibold" style={{ color: 'var(--text)' }}>Account</h2>
            <div className="rounded-xl p-4 space-y-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--accent)' }}>
                  <span className="text-sm font-semibold" style={{ color: 'var(--bg)' }}>
                    {user?.name?.[0]?.toUpperCase() ?? '?'}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{user?.name ?? 'User'}</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>{user?.email ?? 'No email'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'ai' && (
          <div className="space-y-6">
            <h2 className="font-display text-base font-semibold" style={{ color: 'var(--text)' }}>AI & Models</h2>
            <div className="rounded-xl p-4 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              {[
                { label: 'LLM Provider', value: 'Gemini (Google)', desc: 'Primary generation model' },
                { label: 'Embedding Model', value: 'BAAI/bge-small-en-v1.5', desc: 'Local embedding model' },
                { label: 'Reranker', value: 'BAAI/bge-reranker-base', desc: 'Cross-encoder reranking' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{item.label}</p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>{item.desc}</p>
                  </div>
                  <span className="text-xs font-mono" style={{ color: 'var(--accent)' }}>{item.value}</span>
                </div>
              ))}
            </div>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Model configuration is managed via environment variables. See documentation for details.
            </p>
          </div>
        )}

        {activeSection === 'data' && (
          <div className="space-y-6">
            <h2 className="font-display text-base font-semibold" style={{ color: 'var(--text)' }}>Data & Privacy</h2>
            <div className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <p className="text-sm mb-3" style={{ color: 'var(--text)' }}>Data Processing</p>
              <div className="space-y-2 text-xs" style={{ color: 'var(--muted)' }}>
                <p>• Documents are stored locally and in your configured database</p>
                <p>• Document excerpts are sent to your LLM provider (Gemini) for answer generation</p>
                <p>• Embeddings are generated locally using sentence-transformers</p>
                <p>• No personal data is shared with third parties beyond your LLM provider</p>
              </div>
            </div>
            <div className="rounded-xl p-4" style={{ background: 'rgba(228,119,119,0.05)', border: '1px solid rgba(228,119,119,0.2)' }}>
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--error)' }}>Danger Zone</p>
              <button className="btn-danger btn-sm">Delete All Workspace Data</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

