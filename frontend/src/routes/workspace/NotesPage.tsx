import React, { useState } from 'react';
import { useAppSelector } from '@/store/hooks';
import { useGetNotesQuery, useCreateNoteMutation, useDeleteNoteMutation } from '@/store/api/apiSlice';
import { Plus, BookOpen, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { formatRelativeTime } from '@/lib/utils';

export default function NotesPage() {
  const { activeWorkspaceId } = useAppSelector((s) => s.ui);
  const [search, setSearch] = useState('');
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const { data: notes = [], isLoading } = useGetNotesQuery(activeWorkspaceId!, { skip: !activeWorkspaceId });
  const [createNote] = useCreateNoteMutation();
  const [deleteNote] = useDeleteNoteMutation();

  const filtered = notes.filter(n =>
    !search || n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase())
  );

  const activeNote = notes.find(n => n.id === selectedNote);

  const handleCreate = async () => {
    if (!newTitle.trim() || !activeWorkspaceId) return;
    try {
      const note = await createNote({ workspaceId: activeWorkspaceId, title: newTitle, content: newContent }).unwrap();
      setSelectedNote(note.id);
      setCreating(false);
      setNewTitle('');
      setNewContent('');
      toast.success('Note created');
    } catch { toast.error('Failed to create note'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this note?')) return;
    try {
      await deleteNote(id).unwrap();
      if (selectedNote === id) setSelectedNote(null);
      toast.success('Note deleted');
    } catch { toast.error('Failed to delete note'); }
  };

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-64 border-r flex flex-col" style={{ borderColor: 'var(--border)', background: 'var(--sidebar)' }}>
        <div className="p-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center gap-2 flex-1 px-2 py-1.5 rounded" style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}>
              <Search size={12} style={{ color: 'var(--muted)' }} />
              <input className="bg-transparent outline-none text-xs flex-1" style={{ color: 'var(--text)' }} placeholder="Search notes..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn-icon" style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }} onClick={() => setCreating(true)} aria-label="New note">
              <Plus size={14} style={{ color: 'var(--accent)' }} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {isLoading ? (
            [1,2,3].map(i => <div key={i} className="skeleton h-14 rounded-lg" />)
          ) : filtered.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen size={20} className="mx-auto mb-2" style={{ color: 'var(--muted)' }} />
              <p className="text-xs" style={{ color: 'var(--muted)' }}>{search ? 'No matching notes' : 'No notes yet'}</p>
            </div>
          ) : filtered.map(note => (
            <button key={note.id} onClick={() => setSelectedNote(note.id)}
              className="w-full text-left px-3 py-2.5 rounded-lg transition-all group"
              style={{ background: selectedNote === note.id ? 'var(--elevated)' : 'transparent', border: `1px solid ${selectedNote === note.id ? 'var(--border)' : 'transparent'}` }}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: 'var(--text)' }}>{note.title}</p>
                  <p className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--muted)' }}>{note.content.slice(0, 60)}</p>
                  <p className="text-[10px] mt-1" style={{ color: 'var(--muted)' }}>{formatRelativeTime(note.updatedAt)}</p>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity btn-icon btn-sm" onClick={e => { e.stopPropagation(); handleDelete(note.id); }}>
                  <Trash2 size={11} style={{ color: 'var(--error)' }} />
                </button>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col">
        {creating ? (
          <div className="flex-1 p-6 max-w-2xl">
            <input className="input text-base font-medium mb-3" placeholder="Note title..." value={newTitle} onChange={e => setNewTitle(e.target.value)} autoFocus />
            <textarea className="input resize-none text-sm leading-relaxed" rows={12} placeholder="Start writing..." value={newContent} onChange={e => setNewContent(e.target.value)} />
            <div className="flex gap-2 mt-3">
              <button className="btn-primary btn-sm" onClick={handleCreate} disabled={!newTitle.trim()}>Save Note</button>
              <button className="btn-secondary btn-sm" onClick={() => setCreating(false)}>Cancel</button>
            </div>
          </div>
        ) : activeNote ? (
          <div className="flex-1 p-6 overflow-y-auto max-w-2xl">
            <h1 className="font-display text-xl font-semibold mb-1" style={{ color: 'var(--text)' }}>{activeNote.title}</h1>
            <p className="text-xs mb-4" style={{ color: 'var(--muted)' }}>Updated {formatRelativeTime(activeNote.updatedAt)}</p>
            <div className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>{activeNote.content}</div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <BookOpen size={32} className="mb-3" style={{ color: 'var(--muted)' }} />
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>No note selected</p>
            <p className="text-xs mb-4" style={{ color: 'var(--muted)' }}>Select a note or create a new one</p>
            <button className="btn-primary btn-sm" onClick={() => setCreating(true)}><Plus size={13} /> New Note</button>
          </div>
        )}
      </div>
    </div>
  );
}

