import React, { useState } from 'react';
import ReactFlow, {
  MiniMap, Controls, Background,
  type Node, type Edge, BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useAppSelector } from '@/store/hooks';
import { useGetConceptsQuery, useGenerateConceptsMutation, useGetDocumentsQuery } from '@/store/api/apiSlice';
import { Network, Plus, Loader2, Search } from 'lucide-react';
import { toast } from 'sonner';
import type { Concept, ConceptRelation } from '@/types';

const RELATION_COLORS: Record<string, string> = {
  prerequisite_of: '#C7F58A',
  part_of: '#88BDA7',
  related_to: '#D3A66B',
  example_of: '#A3AEA3',
  depends_on: '#E47777',
};

function conceptsToFlow(concepts: Concept[], relations: ConceptRelation[]): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = concepts.map((c, i) => ({
    id: c.id,
    position: c.x != null && c.y != null
      ? { x: c.x, y: c.y }
      : { x: (i % 5) * 200, y: Math.floor(i / 5) * 150 },
    data: {
      label: (
        <div className="text-xs font-medium px-2 py-1" style={{ color: 'var(--text)' }}>
          {c.name}
        </div>
      ),
    },
    style: {
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '8px',
      padding: 0,
      fontSize: '12px',
    },
  }));

  const edges: Edge[] = relations.map((r) => ({
    id: r.id,
    source: r.sourceId,
    target: r.targetId,
    label: r.type.replace('_', ' '),
    style: { stroke: RELATION_COLORS[r.type] || 'var(--muted)', strokeWidth: 1.5 },
    labelStyle: { fill: 'var(--muted)', fontSize: 10 },
    type: 'smoothstep',
    animated: false,
  }));

  return { nodes, edges };
}

export default function ConceptsPage() {
  const { activeWorkspaceId } = useAppSelector((s) => s.ui);
  const [search, setSearch] = useState('');
  const [generating, setGenerating] = useState(false);

  const { data, isLoading } = useGetConceptsQuery(activeWorkspaceId!, {
    skip: !activeWorkspaceId,
  });

  const { data: docsData } = useGetDocumentsQuery(
    { workspaceId: activeWorkspaceId! },
    { skip: !activeWorkspaceId }
  );

  const [generateConcepts] = useGenerateConceptsMutation();

  const concepts = data?.concepts ?? [];
  const relations = data?.relations ?? [];

  const filtered = search
    ? concepts.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : concepts;

  const { nodes, edges } = conceptsToFlow(filtered, relations.filter(
    (r) => filtered.some((c) => c.id === r.sourceId) && filtered.some((c) => c.id === r.targetId)
  ));

  const handleGenerate = async () => {
    const indexedDocs = docsData?.items.filter((d) => d.status === 'indexed') ?? [];
    if (!activeWorkspaceId || indexedDocs.length === 0) {
      toast.error('No indexed documents. Please upload and index documents first.');
      return;
    }
    setGenerating(true);
    try {
      await generateConcepts({
        workspaceId: activeWorkspaceId,
        documentIds: indexedDocs.map((d) => d.id),
      }).unwrap();
      toast.success('Concept graph generated!');
    } catch {
      toast.error('Failed to generate concepts');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <h1 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
            Concept Atlas
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
            {concepts.length} concepts · {relations.length} relationships extracted from your documents
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
          >
            <Search size={13} style={{ color: 'var(--muted)' }} />
            <input
              className="bg-transparent outline-none text-xs w-32"
              style={{ color: 'var(--text)' }}
              placeholder="Search concepts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            className="btn-primary btn-sm"
            onClick={handleGenerate}
            disabled={generating}
          >
            {generating ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Plus size={13} />
            )}
            {generating ? 'Generating...' : 'Extract Concepts'}
          </button>
        </div>
      </div>

      {/* Graph */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 size={24} className="animate-spin" style={{ color: 'var(--muted)' }} />
        </div>
      ) : concepts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: 'var(--elevated)' }}
          >
            <Network size={28} style={{ color: 'var(--muted)' }} />
          </div>
          <h2 className="font-display text-base font-semibold mb-2" style={{ color: 'var(--text)' }}>
            No concepts extracted yet
          </h2>
          <p className="text-sm mb-4" style={{ color: 'var(--muted)' }}>
            Extract key concepts and relationships from your indexed documents
          </p>
          <button className="btn-primary" onClick={handleGenerate} disabled={generating}>
            {generating ? 'Extracting...' : 'Extract Concepts'}
          </button>
        </div>
      ) : (
        <div className="flex-1" style={{ background: 'var(--bg)' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            fitView
            fitViewOptions={{ padding: 0.1 }}
            minZoom={0.3}
            maxZoom={2}
            proOptions={{ hideAttribution: true }}
          >
            <Controls
              style={{
                background: 'var(--elevated)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
              }}
            />
            <MiniMap
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
              }}
              nodeColor="var(--border)"
            />
            <Background
              variant={BackgroundVariant.Dots}
              color="var(--border)"
              gap={24}
              size={1}
            />
          </ReactFlow>
        </div>
      )}
    </div>
  );
}

