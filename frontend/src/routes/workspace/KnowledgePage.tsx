import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAppSelector } from '@/store/hooks';
import {
  useGetDocumentsQuery,
  useGetFoldersQuery,
  useDeleteDocumentMutation,
  useReindexDocumentMutation,
} from '@/store/api/apiSlice';
import type { Document } from '@/types';
import {
  Upload, Search, FileText, FileCode,
  Trash2, RefreshCw, Eye, FolderOpen, Filter,
  CheckCircle, AlertCircle, Clock, Loader2,
} from 'lucide-react';
import { formatFileSize, formatRelativeTime } from '@/lib/utils';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const STATUS_CONFIG = {
  indexed: { label: 'Indexed', color: 'var(--success)', icon: CheckCircle },
  processing: { label: 'Processing', color: 'var(--accent)', icon: Loader2 },
  pending: { label: 'Pending', color: 'var(--muted)', icon: Clock },
  failed: { label: 'Failed', color: 'var(--error)', icon: AlertCircle },
  reindexing: { label: 'Reindexing', color: 'var(--amber)', icon: Loader2 },
};

export default function KnowledgePage() {
  const { activeWorkspaceId } = useAppSelector((s) => s.ui);
  const [search, setSearch] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | undefined>();
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [isUploading, setIsUploading] = useState(false);

  const { data: docsData, isLoading, refetch } = useGetDocumentsQuery(
    { workspaceId: activeWorkspaceId!, search, folderId: selectedFolderId },
    { skip: !activeWorkspaceId, pollingInterval: 5000 }
  );

  const { data: folders = [] } = useGetFoldersQuery(activeWorkspaceId!, {
    skip: !activeWorkspaceId,
  });

  const [deleteDocument] = useDeleteDocumentMutation();
  const [reindexDocument] = useReindexDocumentMutation();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!activeWorkspaceId) {
      toast.error('No workspace selected');
      return;
    }

    setIsUploading(true);
    const token = localStorage.getItem('synapse-token');

    for (const file of acceptedFiles) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('workspace_id', activeWorkspaceId);
      if (selectedFolderId) formData.append('folder_id', selectedFolderId);

      const fileId = crypto.randomUUID();
      setUploadProgress((prev) => ({ ...prev, [fileId]: 0 }));

      try {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/v1/documents/upload');
        if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            setUploadProgress((prev) => ({
              ...prev,
              [fileId]: Math.round((e.loaded / e.total) * 100),
            }));
          }
        };

        await new Promise<void>((resolve, reject) => {
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              toast.success(`"${file.name}" uploaded and queued for indexing`);
              resolve();
            } else {
              reject(new Error(xhr.responseText));
            }
          };
          xhr.onerror = () => reject(new Error('Upload failed'));
          xhr.send(formData);
        });
      } catch (err) {
        toast.error(`Failed to upload "${file.name}"`);
      } finally {
        setUploadProgress((prev) => {
          const next = { ...prev };
          delete next[fileId];
          return next;
        });
      }
    }

    setIsUploading(false);
    refetch();
  }, [activeWorkspaceId, selectedFolderId, refetch]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'text/csv': ['.csv'],
      'application/json': ['.json'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
  });

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Delete "${doc.name}"? This will remove all associated vectors.`)) return;
    try {
      await deleteDocument(doc.id).unwrap();
      toast.success('Document deleted');
    } catch {
      toast.error('Failed to delete document');
    }
  };

  const handleReindex = async (doc: Document) => {
    try {
      await reindexDocument(doc.id).unwrap();
      toast.success('Reindexing started');
    } catch {
      toast.error('Failed to start reindexing');
    }
  };

  const documents = docsData?.items ?? [];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <h1 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
            Knowledge Library
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
            {docsData?.total ?? 0} documents · manage and index your learning materials
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
          >
            <Search size={13} style={{ color: 'var(--muted)' }} />
            <input
              className="bg-transparent outline-none text-sm w-40"
              style={{ color: 'var(--text)' }}
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar: Folders */}
        <div
          className="w-48 border-r flex-shrink-0 p-3 overflow-y-auto"
          style={{ borderColor: 'var(--border)' }}
        >
          <p className="label mb-2">Folders</p>
          <button
            className={cn(
              'sidebar-item w-full text-left',
              !selectedFolderId && 'active'
            )}
            onClick={() => setSelectedFolderId(undefined)}
          >
            <FolderOpen size={14} style={{ color: 'var(--muted)' }} />
            <span className="text-xs">All Documents</span>
          </button>
          {folders.map((folder) => (
            <button
              key={folder.id}
              className={cn(
                'sidebar-item w-full text-left',
                selectedFolderId === folder.id && 'active'
              )}
              onClick={() => setSelectedFolderId(folder.id)}
            >
              <FolderOpen size={14} style={{ color: 'var(--muted)' }} />
              <span className="text-xs truncate">{folder.name}</span>
              <span className="text-[10px] ml-auto" style={{ color: 'var(--muted)' }}>
                {folder.documentCount}
              </span>
            </button>
          ))}
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Upload zone */}
          <div
            {...getRootProps()}
            className={cn(
              'rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-all mb-6',
              isDragActive && 'scale-[0.99]'
            )}
            style={{
              borderColor: isDragActive ? 'var(--accent)' : 'var(--border)',
              background: isDragActive ? 'rgba(199,245,138,0.05)' : 'var(--surface)',
            }}
          >
            <input {...getInputProps()} />
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-3"
              style={{ background: isDragActive ? 'rgba(199,245,138,0.15)' : 'var(--elevated)' }}
            >
              <Upload size={18} style={{ color: isDragActive ? 'var(--accent)' : 'var(--muted)' }} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
              {isDragActive ? 'Drop files here' : 'Upload documents'}
            </p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Drag & drop or click to browse · PDF, DOCX, TXT, MD, CSV, JSON · Max 50MB
            </p>
          </div>

          {/* Upload progress */}
          {Object.keys(uploadProgress).length > 0 && (
            <div className="mb-4 space-y-2">
              {Object.entries(uploadProgress).map(([id, progress]) => (
                <div key={id} className="card-elevated">
                  <div className="flex items-center gap-2 mb-2">
                    <Loader2 size={14} className="animate-spin" style={{ color: 'var(--accent)' }} />
                    <span className="text-xs" style={{ color: 'var(--text)' }}>Uploading...</span>
                    <span className="ml-auto text-xs font-mono" style={{ color: 'var(--accent)' }}>
                      {progress}%
                    </span>
                  </div>
                  <div className="h-1 rounded-full" style={{ background: 'var(--border)' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${progress}%`, background: 'var(--accent)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Documents list */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card skeleton h-16" />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                style={{ background: 'var(--elevated)' }}
              >
                <FileText size={22} style={{ color: 'var(--muted)' }} />
              </div>
              <p className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                No documents yet
              </p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Upload your first document to start building your knowledge base
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => (
                <DocumentRow
                  key={doc.id}
                  document={doc}
                  onDelete={() => handleDelete(doc)}
                  onReindex={() => handleReindex(doc)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DocumentRow({
  document: doc,
  onDelete,
  onReindex,
}: {
  document: Document;
  onDelete: () => void;
  onReindex: () => void;
}) {
  const status = STATUS_CONFIG[doc.status] || STATUS_CONFIG.pending;
  const StatusIcon = status.icon;

  return (
    <div
      className="flex items-center gap-4 px-4 py-3 rounded-lg transition-all group"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-subtle)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
      }}
    >
      {/* Type icon */}
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: 'var(--elevated)' }}
      >
        <FileText size={16} style={{ color: 'var(--muted)' }} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>
            {doc.name}
          </span>
          <span className="badge badge-muted text-[10px] flex-shrink-0">
            {doc.type.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="text-xs" style={{ color: 'var(--muted)' }}>
            {formatFileSize(doc.fileSize)}
          </span>
          {doc.pageCount && (
            <span className="text-xs" style={{ color: 'var(--muted)' }}>
              {doc.pageCount} pages
            </span>
          )}
          {doc.chunkCount && (
            <span className="text-xs" style={{ color: 'var(--muted)' }}>
              {doc.chunkCount} chunks
            </span>
          )}
          <span className="text-xs" style={{ color: 'var(--muted)' }}>
            {formatRelativeTime(doc.uploadedAt)}
          </span>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <StatusIcon
          size={12}
          style={{
            color: status.color,
            animation: ['processing', 'reindexing'].includes(doc.status) ? 'spin 1s linear infinite' : undefined,
          }}
        />
        <span className="text-xs" style={{ color: status.color }}>{status.label}</span>
      </div>

      {/* Actions (visible on hover) */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button
          className="btn-icon btn-ghost btn-sm"
          onClick={onReindex}
          title="Reindex"
          aria-label="Reindex document"
        >
          <RefreshCw size={13} style={{ color: 'var(--muted)' }} />
        </button>
        <button
          className="btn-icon btn-ghost btn-sm"
          onClick={onDelete}
          title="Delete"
          aria-label="Delete document"
        >
          <Trash2 size={13} style={{ color: 'var(--error)' }} />
        </button>
      </div>
    </div>
  );
}

