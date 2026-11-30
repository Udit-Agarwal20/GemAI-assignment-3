"""
SYNAPSE AI — Intelligent Document Chunking Service
Supports: recursive token-aware, heading-aware, semantic, code-aware, parent-child
"""
from __future__ import annotations
import re
import hashlib
import uuid
from dataclasses import dataclass, field
from typing import List, Optional
from app.core.config import settings
from app.core.logging import log


@dataclass
class Chunk:
    id: str
    document_id: str
    workspace_id: str
    content: str
    source_filename: str
    page_number: Optional[int] = None
    section_title: Optional[str] = None
    parent_chunk_id: Optional[str] = None
    chunk_position: int = 0
    content_hash: str = ""
    embedding_model_version: str = ""
    chunk_strategy: str = "recursive"

    def __post_init__(self) -> None:
        if not self.content_hash:
            self.content_hash = hashlib.sha256(self.content.encode()).hexdigest()
        if not self.id:
            self.id = str(uuid.uuid4())


def _estimate_tokens(text: str) -> int:
    """Rough token estimate: 1 token ≈ 4 chars for English."""
    return max(1, len(text) // 4)


def _split_on_separators(text: str, separators: List[str], chunk_size: int, overlap: int) -> List[str]:
    """Split text recursively on separators then merge small pieces."""
    chunks: List[str] = []

    # Find the first separator that appears in the text
    sep_used = ""
    for sep in separators:
        if sep in text:
            sep_used = sep
            break

    if not sep_used:
        # No separator found — split by character count
        start = 0
        while start < len(text):
            end = start + chunk_size * 4  # rough chars
            chunks.append(text[start:end].strip())
            start += (chunk_size - overlap) * 4
        return [c for c in chunks if c]

    parts = text.split(sep_used)
    current = ""

    for part in parts:
        candidate = (current + sep_used + part).strip() if current else part.strip()
        if _estimate_tokens(candidate) <= chunk_size:
            current = candidate
        else:
            if current:
                chunks.append(current)
            # Part itself may be too large — recurse with next separator
            if _estimate_tokens(part) > chunk_size:
                next_seps = separators[separators.index(sep_used) + 1:] if sep_used in separators else []
                if next_seps:
                    chunks.extend(_split_on_separators(part, next_seps, chunk_size, overlap))
                else:
                    chunks.append(part[:chunk_size * 4])
            else:
                current = part.strip()

    if current:
        chunks.append(current)

    # Add overlap
    with_overlap: List[str] = []
    for i, chunk in enumerate(chunks):
        if i > 0 and overlap > 0:
            prev_tokens = chunks[i - 1].split()
            overlap_text = " ".join(prev_tokens[-overlap:]) + " "
            chunk = overlap_text + chunk
        with_overlap.append(chunk.strip())

    return [c for c in with_overlap if c.strip()]


def chunk_recursive(
    text: str,
    document_id: str,
    workspace_id: str,
    source_filename: str,
    chunk_size: int = settings.CHUNK_SIZE,
    overlap: int = settings.CHUNK_OVERLAP,
    page_number: Optional[int] = None,
) -> List[Chunk]:
    """Standard recursive token-aware chunking."""
    separators = ["\n\n", "\n", ". ", "! ", "? ", "; ", ", ", " ", ""]
    raw_chunks = _split_on_separators(text, separators, chunk_size, overlap)

    chunks = []
    for i, content in enumerate(raw_chunks):
        if not content.strip():
            continue
        chunks.append(Chunk(
            id=str(uuid.uuid4()),
            document_id=document_id,
            workspace_id=workspace_id,
            content=content.strip(),
            source_filename=source_filename,
            page_number=page_number,
            chunk_position=i,
            chunk_strategy="recursive",
        ))
    return chunks


def chunk_heading_aware(
    text: str,
    document_id: str,
    workspace_id: str,
    source_filename: str,
    chunk_size: int = settings.CHUNK_SIZE,
    overlap: int = settings.CHUNK_OVERLAP,
) -> List[Chunk]:
    """Split on headings first, then recursively chunk within sections."""
    heading_pattern = re.compile(r'^(#{1,6}\s.+|.+\n[=\-]{3,})$', re.MULTILINE)
    sections = re.split(heading_pattern, text)

    chunks: List[Chunk] = []
    current_heading = ""
    pos = 0

    for section in sections:
        if heading_pattern.match(section.strip()):
            current_heading = section.strip().lstrip('#').strip()
            continue

        if not section.strip():
            continue

        sub_chunks = chunk_recursive(section, document_id, workspace_id, source_filename, chunk_size, overlap)
        for c in sub_chunks:
            c.section_title = current_heading
            c.chunk_position = pos
            c.chunk_strategy = "heading_aware"
            chunks.append(c)
            pos += 1

    # Fallback to recursive if heading split produced nothing
    if not chunks:
        return chunk_recursive(text, document_id, workspace_id, source_filename, chunk_size, overlap)

    return chunks


def chunk_code_aware(
    text: str,
    document_id: str,
    workspace_id: str,
    source_filename: str,
    chunk_size: int = settings.CHUNK_SIZE,
    overlap: int = settings.CHUNK_OVERLAP,
) -> List[Chunk]:
    """Preserve code blocks intact; split prose sections normally."""
    code_block_pattern = re.compile(r'(```[\s\S]*?```|~~~[\s\S]*?~~~)', re.MULTILINE)
    parts = code_block_pattern.split(text)

    chunks: List[Chunk] = []
    pos = 0
    for part in parts:
        if not part.strip():
            continue
        if part.startswith('```') or part.startswith('~~~'):
            # Keep code blocks as single chunks
            chunks.append(Chunk(
                id=str(uuid.uuid4()),
                document_id=document_id,
                workspace_id=workspace_id,
                content=part.strip(),
                source_filename=source_filename,
                chunk_position=pos,
                chunk_strategy="code_aware",
            ))
            pos += 1
        else:
            sub = chunk_recursive(part, document_id, workspace_id, source_filename, chunk_size, overlap)
            for c in sub:
                c.chunk_position = pos
                c.chunk_strategy = "code_aware"
                chunks.append(c)
                pos += 1
    return chunks


def chunk_parent_child(
    text: str,
    document_id: str,
    workspace_id: str,
    source_filename: str,
    child_size: int = settings.CHUNK_SIZE,
    overlap: int = settings.CHUNK_OVERLAP,
    parent_size: int = settings.PARENT_CHUNK_SIZE,
) -> List[Chunk]:
    """
    Two-level hierarchy: large parent chunks contain smaller child chunks.
    Index child chunks in Qdrant; retrieve parent for context.
    """
    parents = chunk_recursive(text, document_id, workspace_id, source_filename, parent_size, overlap // 2)
    all_chunks: List[Chunk] = []

    for parent in parents:
        parent.chunk_strategy = "parent"
        all_chunks.append(parent)
        children = chunk_recursive(
            parent.content, document_id, workspace_id, source_filename, child_size, overlap
        )
        for child in children:
            child.parent_chunk_id = parent.id
            child.chunk_strategy = "parent_child"
            all_chunks.append(child)

    return all_chunks


class ChunkingService:
    STRATEGIES = {
        "recursive": chunk_recursive,
        "heading_aware": chunk_heading_aware,
        "code_aware": chunk_code_aware,
    }

    def chunk(
        self,
        text: str,
        document_id: str,
        workspace_id: str,
        source_filename: str,
        strategy: str = "heading_aware",
        use_parent_child: bool = True,
    ) -> List[Chunk]:
        """Main entry point: chunk text using the given strategy."""
        log.info("chunking_document", strategy=strategy, source=source_filename)

        if use_parent_child and strategy != "parent_child":
            return chunk_parent_child(text, document_id, workspace_id, source_filename)

        fn = self.STRATEGIES.get(strategy, chunk_heading_aware)
        return fn(text, document_id, workspace_id, source_filename)


chunking_service = ChunkingService()

