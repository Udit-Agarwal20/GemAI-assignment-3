"""
SYNAPSE AI — Hybrid Retrieval Service
Combines dense (semantic) + sparse (BM25/lexical) + reciprocal rank fusion + reranking
"""
from __future__ import annotations
import time
from typing import List, Optional
from dataclasses import dataclass

from qdrant_client.models import (
    Filter, FieldCondition, MatchValue,
    SearchRequest, SparseVector, NamedVector, NamedSparseVector,
)
from rank_bm25 import BM25Okapi

from app.core.config import settings
from app.core.logging import log
from app.db.qdrant import get_qdrant
from app.rag.embeddings.service import get_embedding_service


@dataclass
class RetrievedChunk:
    id: str
    document_id: str
    document_name: str
    content: str
    page_number: Optional[int]
    section_title: Optional[str]
    dense_score: float
    sparse_score: float = 0.0
    rerank_score: Optional[float] = None
    final_rank: int = 0
    parent_chunk_id: Optional[str] = None


def _build_filter(workspace_id: str, document_ids: Optional[List[str]] = None) -> Filter:
    conditions = [
        FieldCondition(key="workspace_id", match=MatchValue(value=workspace_id))
    ]
    if document_ids:
        conditions.append(
            FieldCondition(key="document_id", match=MatchValue(any=document_ids))
        )
    return Filter(must=conditions)


def _reciprocal_rank_fusion(
    dense_hits: List[RetrievedChunk],
    sparse_hits: List[RetrievedChunk],
    k: int = 60,
) -> List[RetrievedChunk]:
    """Combine dense and sparse rankings using RRF."""
    scores: dict[str, float] = {}
    chunks: dict[str, RetrievedChunk] = {}

    for rank, chunk in enumerate(dense_hits):
        scores[chunk.id] = scores.get(chunk.id, 0.0) + 1.0 / (k + rank + 1)
        chunks[chunk.id] = chunk

    for rank, chunk in enumerate(sparse_hits):
        scores[chunk.id] = scores.get(chunk.id, 0.0) + 1.0 / (k + rank + 1)
        if chunk.id not in chunks:
            chunks[chunk.id] = chunk

    # Sort by fused score descending
    sorted_ids = sorted(scores.keys(), key=lambda x: scores[x], reverse=True)
    result = []
    for rank, cid in enumerate(sorted_ids):
        c = chunks[cid]
        c.dense_score = scores[cid]  # Use fused score
        c.final_rank = rank
        result.append(c)

    return result


class RetrievalService:
    """Hybrid retrieval: dense + sparse + RRF + optional reranking."""

    def __init__(self) -> None:
        self._reranker = None

    def _get_reranker(self):
        if not settings.RERANKER_ENABLED:
            return None
        if self._reranker is None:
            try:
                from sentence_transformers import CrossEncoder
                self._reranker = CrossEncoder(settings.RERANKER_MODEL)
                log.info("reranker_loaded", model=settings.RERANKER_MODEL)
            except Exception as e:
                log.warning("reranker_load_failed", error=str(e))
                self._reranker = None
        return self._reranker

    async def retrieve(
        self,
        query: str,
        workspace_id: str,
        document_ids: Optional[List[str]] = None,
        top_k: int = settings.RETRIEVAL_TOP_K,
        final_k: int = settings.FINAL_CONTEXT_K,
    ) -> tuple[List[RetrievedChunk], dict]:
        """
        Run hybrid retrieval: dense + sparse → RRF → rerank → top final_k.
        Returns (chunks, trace_info).
        """
        t0 = time.monotonic()
        embedder = get_embedding_service()
        client = get_qdrant()

        query_embedding = embedder.embed_query(query)
        collection = settings.QDRANT_COLLECTION
        qfilter = _build_filter(workspace_id, document_ids)

        # ── Dense retrieval ───────────────────────────────────────────────
        try:
            dense_results = await client.search(
                collection_name=collection,
                query_vector=NamedVector(name="dense", vector=query_embedding.tolist()),
                query_filter=qfilter,
                limit=top_k,
                with_payload=True,
            )
            dense_hits = [
                RetrievedChunk(
                    id=str(r.id),
                    document_id=r.payload.get("document_id", ""),
                    document_name=r.payload.get("source_filename", ""),
                    content=r.payload.get("content", ""),
                    page_number=r.payload.get("page_number"),
                    section_title=r.payload.get("section_title"),
                    dense_score=r.score,
                    parent_chunk_id=r.payload.get("parent_chunk_id"),
                )
                for r in dense_results
            ]
        except Exception as e:
            log.warning("dense_retrieval_failed", error=str(e))
            dense_hits = []

        # ── Sparse retrieval (BM25-style via tokenized query) ─────────────
        # For Qdrant sparse vectors, we build a simple TF-IDF style representation
        # In production this would use SPLADE or similar; here we use BM25 token weights
        sparse_hits: List[RetrievedChunk] = []
        try:
            tokens = query.lower().split()
            # Create sparse vector from token hashes
            indices = [abs(hash(t)) % 30000 for t in set(tokens)]
            values = [1.0 / len(tokens)] * len(indices)

            sparse_results = await client.search(
                collection_name=collection,
                query_vector=NamedSparseVector(
                    name="sparse",
                    vector=SparseVector(indices=indices, values=values),
                ),
                query_filter=qfilter,
                limit=top_k,
                with_payload=True,
            )
            sparse_hits = [
                RetrievedChunk(
                    id=str(r.id),
                    document_id=r.payload.get("document_id", ""),
                    document_name=r.payload.get("source_filename", ""),
                    content=r.payload.get("content", ""),
                    page_number=r.payload.get("page_number"),
                    section_title=r.payload.get("section_title"),
                    dense_score=0.0,
                    sparse_score=r.score,
                    parent_chunk_id=r.payload.get("parent_chunk_id"),
                )
                for r in sparse_results
            ]
        except Exception as e:
            log.warning("sparse_retrieval_failed", error=str(e))
            sparse_hits = []

        retrieval_ms = int((time.monotonic() - t0) * 1000)
        retrieval_method = "hybrid" if (dense_hits and sparse_hits) else ("dense" if dense_hits else "sparse")

        # ── RRF Fusion ────────────────────────────────────────────────────
        fused = _reciprocal_rank_fusion(dense_hits, sparse_hits)

        # Deduplicate by content hash
        seen: set[str] = set()
        deduped = []
        for c in fused:
            key = c.content[:100]
            if key not in seen:
                seen.add(key)
                deduped.append(c)

        candidates = deduped[:top_k]

        # ── Reranking ─────────────────────────────────────────────────────
        reranker = self._get_reranker()
        reranking_enabled = False
        if reranker and candidates:
            try:
                pairs = [(query, c.content) for c in candidates]
                rerank_scores = reranker.predict(pairs)
                for chunk, score in zip(candidates, rerank_scores):
                    chunk.rerank_score = float(score)
                candidates.sort(key=lambda c: c.rerank_score or 0, reverse=True)
                reranking_enabled = True
            except Exception as e:
                log.warning("reranking_failed", error=str(e))

        final_chunks = candidates[:final_k]
        for i, c in enumerate(final_chunks):
            c.final_rank = i

        trace_info = {
            "retrieval_method": retrieval_method,
            "retrieval_latency_ms": retrieval_ms,
            "documents_searched": len(document_ids) if document_ids else "all",
            "dense_candidates": len(dense_hits),
            "sparse_candidates": len(sparse_hits),
            "fused_candidates": len(fused),
            "final_chunks": len(final_chunks),
            "reranking_enabled": reranking_enabled,
        }

        return final_chunks, trace_info


retrieval_service = RetrievalService()

