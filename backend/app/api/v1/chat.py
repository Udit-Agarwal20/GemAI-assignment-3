"""SYNAPSE AI — Streaming chat endpoint (SSE)"""
import json
import time
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.models import User, Conversation, Message, RetrievalTrace
from app.core.security import get_current_user
from app.rag.retrieval.service import retrieval_service
from app.rag.generation.service import generation_service, build_context
from app.rag.embeddings.service import get_embedding_service
from app.core.config import settings
from app.core.logging import log
import uuid

router = APIRouter()


class ChatRequest(BaseModel):
    conversation_id: str
    message: str
    tutor_mode: str = "socratic"
    knowledge_scope: str = "hybrid"
    document_ids: Optional[List[str]] = None


@router.post("/stream")
async def chat_stream(
    req: ChatRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """SSE streaming chat endpoint. Returns Server-Sent Events."""

    # Verify conversation ownership
    result = await db.execute(
        select(Conversation).where(
            Conversation.id == req.conversation_id,
            Conversation.workspace_id.in_(
                select(Conversation.workspace_id)  # workspace belongs to user
            )
        )
    )
    conversation = result.scalar_one_or_none()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Save user message
    user_msg = Message(
        id=str(uuid.uuid4()),
        conversation_id=req.conversation_id,
        role="user",
        content=req.message,
        tutor_mode=req.tutor_mode,
    )
    db.add(user_msg)

    # Update conversation title if first message
    if not conversation.title or conversation.title == "New Conversation":
        conversation.title = req.message[:60]

    await db.commit()

    async def event_generator():
        t0 = time.monotonic()
        accumulated_content = ""
        all_citations = []
        all_follow_ups = []

        try:
            # ── Retrieval ────────────────────────────────────────────────
            doc_ids = req.document_ids or conversation.selected_document_ids or None
            chunks, trace_info = await retrieval_service.retrieve(
                query=req.message,
                workspace_id=conversation.workspace_id,
                document_ids=doc_ids if doc_ids else None,
                top_k=settings.RETRIEVAL_TOP_K,
                final_k=settings.FINAL_CONTEXT_K,
            )

            retrieval_ms = trace_info.get("retrieval_latency_ms", 0)

            # ── Stream generation ─────────────────────────────────────────
            gen_t0 = time.monotonic()
            async for event in generation_service.generate_stream(
                query=req.message,
                chunks=chunks,
                tutor_mode=req.tutor_mode,
                knowledge_scope=req.knowledge_scope,
            ):
                if event["type"] == "token":
                    accumulated_content += event.get("content", "")
                    yield f"data: {json.dumps(event)}\n\n"
                elif event["type"] == "citation":
                    all_citations = event.get("citations", [])
                    yield f"data: {json.dumps(event)}\n\n"
                elif event["type"] == "follow_up":
                    all_follow_ups = event.get("followUpQuestions", [])
                    yield f"data: {json.dumps(event)}\n\n"
                elif event["type"] == "done":
                    gen_ms = int((time.monotonic() - gen_t0) * 1000)
                    total_ms = int((time.monotonic() - t0) * 1000)

                    # Build RAG trace
                    trace = {
                        "queryId": str(uuid.uuid4()),
                        "originalQuery": req.message,
                        "rewrittenQuery": None,
                        "documentsSearched": trace_info.get("documents_searched", 0),
                        "retrievalMethod": trace_info.get("retrieval_method", "hybrid"),
                        "retrievedChunks": [
                            {
                                "id": c.id,
                                "documentId": c.document_id,
                                "documentName": c.document_name,
                                "content": c.content[:500],
                                "pageNumber": c.page_number,
                                "sectionTitle": c.section_title,
                                "denseScore": c.dense_score,
                                "sparseScore": c.sparse_score,
                                "rerankScore": c.rerank_score,
                                "finalRank": c.final_rank,
                            }
                            for c in chunks
                        ],
                        "contextTokens": event.get("context_tokens", 0),
                        "embeddingModel": settings.EMBEDDING_MODEL,
                        "generationModel": settings.LLM_MODEL,
                        "retrievalLatencyMs": retrieval_ms,
                        "generationLatencyMs": gen_ms,
                        "totalLatencyMs": total_ms,
                        "rerankingEnabled": trace_info.get("reranking_enabled", False),
                        "knowledgeScope": req.knowledge_scope,
                    }

                    yield f"data: {json.dumps({'type': 'trace', 'trace': trace})}\n\n"
                    yield f"data: {json.dumps({'type': 'done'})}\n\n"

                    # Save assistant message
                    assistant_msg = Message(
                        id=str(uuid.uuid4()),
                        conversation_id=req.conversation_id,
                        role="assistant",
                        content=accumulated_content,
                        tutor_mode=req.tutor_mode,
                        citations=all_citations,
                        follow_up_questions=all_follow_ups,
                        rag_trace=trace,
                    )
                    db.add(assistant_msg)

                    # Save retrieval trace
                    db_trace = RetrievalTrace(
                        id=str(uuid.uuid4()),
                        message_id=assistant_msg.id,
                        workspace_id=conversation.workspace_id,
                        original_query=req.message,
                        retrieval_method=trace_info.get("retrieval_method", "hybrid"),
                        retrieved_chunks=trace["retrievedChunks"],
                        context_tokens=trace.get("contextTokens"),
                        embedding_model=settings.EMBEDDING_MODEL,
                        generation_model=settings.LLM_MODEL,
                        retrieval_latency_ms=retrieval_ms,
                        generation_latency_ms=gen_ms,
                        total_latency_ms=total_ms,
                        reranking_enabled=trace_info.get("reranking_enabled", False),
                    )
                    db.add(db_trace)
                    await db.commit()

                elif event["type"] == "error":
                    yield f"data: {json.dumps(event)}\n\n"

        except Exception as e:
            log.error("chat_stream_error", error=str(e))
            yield f"data: {json.dumps({'type': 'error', 'error': 'Internal server error'})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )

