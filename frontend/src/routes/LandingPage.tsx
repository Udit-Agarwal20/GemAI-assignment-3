import React, { useRef, useEffect, useState, Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Zap, Library, Network, FlaskConical, ChevronRight, Shield, Cpu } from 'lucide-react';

const NeuralNetworkCanvas = lazy(() => import('@/components/three/NeuralNetwork'));

function NeuralFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative w-64 h-64">
        {[0,1,2,3,4,5,6,7].map(i => (
          <div key={i}
            className="absolute rounded-full border animate-pulse-soft"
            style={{
              width: `${8 + (i % 3) * 6}px`,
              height: `${8 + (i % 3) * 6}px`,
              left: `${20 + Math.cos(i * Math.PI / 4) * 90}px`,
              top: `${20 + Math.sin(i * Math.PI / 4) * 90}px`,
              borderColor: 'rgba(199,245,138,0.4)',
              background: 'rgba(199,245,138,0.1)',
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    // Check WebGL support
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setWebglSupported(!!gl);
    } catch { setWebglSupported(false); }
  }, []);

  const features = [
    {
      icon: Library,
      title: 'Knowledge Ingestion',
      desc: 'Upload PDFs, DOCX, Markdown and more. SYNAPSE extracts, chunks and embeds every page into a searchable vector index.',
      color: 'var(--teal)',
    },
    {
      icon: Network,
      title: 'Hybrid RAG Retrieval',
      desc: 'Combines dense semantic search with sparse lexical retrieval and cross-encoder reranking for precise, relevant answers.',
      color: 'var(--accent)',
    },
    {
      icon: Zap,
      title: 'Six Tutor Modes',
      desc: 'Socratic guidance, deep explanation, quick answers, coding tutor, exam prep and ELI5 — all grounded in your documents.',
      color: 'var(--amber)',
    },
    {
      icon: FlaskConical,
      title: 'Adaptive Practice',
      desc: 'AI-generated quizzes sourced from your knowledge base. Spaced repetition and mastery tracking built in.',
      color: 'var(--teal)',
    },
  ];

  const pipeline = [
    { step: '01', label: 'Upload', desc: 'PDF, DOCX, TXT, MD' },
    { step: '02', label: 'Extract', desc: 'Text, headings, metadata' },
    { step: '03', label: 'Chunk', desc: 'Semantic segmentation' },
    { step: '04', label: 'Embed', desc: 'BGE-small-en-v1.5' },
    { step: '05', label: 'Index', desc: 'Qdrant vector store' },
    { step: '06', label: 'Retrieve', desc: 'Hybrid + rerank' },
    { step: '07', label: 'Generate', desc: 'Gemini + citations' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: 'rgba(16,19,17,0.9)', borderColor: 'var(--border)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <Zap size={13} style={{ color: 'var(--bg)' }} strokeWidth={2.5} />
            </div>
            <span className="font-display font-semibold text-sm" style={{ color: 'var(--text)' }}>SYNAPSE</span>
            <span className="text-xs" style={{ color: 'var(--muted)' }}>AI</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            {['Features', 'How It Works', 'Knowledge Engine'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g, '-')}`}
                className="text-sm transition-colors" style={{ color: 'var(--muted)' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}>
                {item}
              </a>
            ))}
          </div>
          <button className="btn-primary btn-sm" onClick={() => navigate('/workspace')}>
            Launch Workspace <ArrowRight size={13} />
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-16 px-6 min-h-screen flex items-center">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs mb-6"
              style={{ background: 'rgba(199,245,138,0.08)', border: '1px solid rgba(199,245,138,0.2)', color: 'var(--accent)' }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
              Advanced RAG · Document-Grounded AI
            </div>

            <h1 className="font-display text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight mb-6 text-balance" style={{ color: 'var(--text)' }}>
              Learning,{' '}
              <span className="text-gradient-accent">engineered</span>
              {' '}around you.
            </h1>

            <p className="text-lg leading-relaxed mb-8 max-w-lg" style={{ color: 'var(--muted)' }}>
              SYNAPSE turns your study materials into an intelligent, interactive learning experience. Upload documents, ask questions, and receive cited, grounded answers from your own knowledge base.
            </p>

            <div className="flex flex-wrap gap-3">
              <button className="btn-primary btn-lg" onClick={() => navigate('/workspace')}>
                Launch Workspace <ArrowRight size={16} />
              </button>
              <button className="btn-secondary btn-lg" onClick={() => document.getElementById('knowledge-engine')?.scrollIntoView({ behavior: 'smooth' })}>
                Explore Knowledge Engine
              </button>
            </div>

            {/* Trust signals — only factual */}
            <div className="flex items-center gap-6 mt-10">
              {[
                { icon: Shield, label: 'Local embeddings' },
                { icon: Cpu, label: 'Hybrid RAG' },
                { icon: Network, label: 'Citation-grounded' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <Icon size={13} style={{ color: 'var(--muted)' }} />
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Neural network visualization */}
          <div className="relative h-[500px] rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            {webglSupported && !prefersReducedMotion ? (
              <Suspense fallback={<NeuralFallback />}>
                <NeuralNetworkCanvas />
              </Suspense>
            ) : (
              <NeuralFallback />
            )}
            <div className="absolute bottom-0 left-0 right-0 p-4"
              style={{ background: 'linear-gradient(to top, var(--surface), transparent)' }}>
              <p className="text-xs text-center" style={{ color: 'var(--muted)' }}>
                Neural concept network — representing connected knowledge
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-3" style={{ color: 'var(--text)' }}>
              Built for serious learners
            </h2>
            <p className="text-base" style={{ color: 'var(--muted)' }}>
              Every feature designed around evidence-based learning and document-grounded AI
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-xl p-6 transition-all"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = `${f.color}30`}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-4"
                    style={{ background: `${f.color}15` }}>
                    <Icon size={18} style={{ color: f.color }} />
                  </div>
                  <h3 className="font-display text-base font-semibold mb-2" style={{ color: 'var(--text)' }}>{f.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RAG Pipeline visualization */}
      <section id="knowledge-engine" className="py-20 px-6 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-3" style={{ color: 'var(--text)' }}>
              How It Works
            </h2>
            <p className="text-base" style={{ color: 'var(--muted)' }}>
              A complete RAG pipeline — from raw document to cited, grounded answer
            </p>
          </div>

          {/* Pipeline steps */}
          <div className="relative">
            <div className="hidden md:block absolute top-5 left-0 right-0 h-px" style={{ background: 'var(--border)', zIndex: 0 }} />
            <div className="grid grid-cols-7 gap-2 relative z-10">
              {pipeline.map((p, i) => (
                <div key={p.step} className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3 font-mono text-xs font-bold"
                    style={{ background: 'var(--surface)', border: `2px solid ${i < 5 ? 'var(--accent)' : 'var(--teal)'}`, color: i < 5 ? 'var(--accent)' : 'var(--teal)' }}>
                    {p.step}
                  </div>
                  <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text)' }}>{p.label}</p>
                  <p className="text-[10px]" style={{ color: 'var(--muted)' }}>{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{ background: 'var(--accent)' }}>
            <Zap size={28} style={{ color: 'var(--bg)' }} strokeWidth={2.5} />
          </div>
          <h2 className="font-display text-3xl font-bold mb-4" style={{ color: 'var(--text)' }}>
            Ready to learn intelligently?
          </h2>
          <p className="text-base mb-8" style={{ color: 'var(--muted)' }}>
            Upload your first document and ask SYNAPSE anything about it. No fabricated data, no fake citations — only what your knowledge base contains.
          </p>
          <button className="btn-primary btn-lg" onClick={() => navigate('/workspace')}>
            Launch Workspace <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-6" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <Zap size={10} style={{ color: 'var(--bg)' }} strokeWidth={3} />
            </div>
            <span className="font-display text-xs font-semibold" style={{ color: 'var(--text)' }}>SYNAPSE AI</span>
          </div>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Independently developed.
          </p>
        </div>
      </footer>
    </div>
  );
}

