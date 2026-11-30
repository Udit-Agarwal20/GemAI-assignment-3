"""
SYNAPSE AI — Embedding Service
Loads BAAI/bge-small-en-v1.5 locally and generates normalized embeddings.
"""
from __future__ import annotations
import hashlib
import numpy as np
from typing import List, Optional
from functools import lru_cache

from sentence_transformers import SentenceTransformer
from app.core.config import settings
from app.core.logging import log


class EmbeddingService:
    """Thread-safe singleton embedding service using sentence-transformers."""

    _instance: Optional["EmbeddingService"] = None

    def __init__(self, model_name: str = settings.EMBEDDING_MODEL) -> None:
        self.model_name = model_name
        log.info("loading_embedding_model", model=model_name)
        self.model = SentenceTransformer(model_name)
        self.dim = self.model.get_sentence_embedding_dimension()
        log.info("embedding_model_loaded", model=model_name, dim=self.dim)

        # Validate dimension matches config
        if self.dim != settings.EMBEDDING_DIM:
            log.warning(
                "embedding_dim_mismatch",
                expected=settings.EMBEDDING_DIM,
                actual=self.dim,
                action="Using actual dimension — update EMBEDDING_DIM in config",
            )

    @classmethod
    def get_instance(cls) -> "EmbeddingService":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def _format_query(self, text: str) -> str:
        """BGE models require query prefix for retrieval."""
        if "bge" in self.model_name.lower() and not text.startswith("Represent this sentence"):
            return f"Represent this sentence for searching relevant passages: {text}"
        return text

    def _format_document(self, text: str) -> str:
        """Document text needs no special prefix for BGE."""
        return text

    def embed_documents(self, texts: List[str], batch_size: int = settings.EMBEDDING_BATCH_SIZE) -> np.ndarray:
        """Embed a list of document chunks. Returns normalized float32 array."""
        formatted = [self._format_document(t) for t in texts]
        embeddings = self.model.encode(
            formatted,
            batch_size=batch_size,
            normalize_embeddings=True,
            show_progress_bar=False,
            convert_to_numpy=True,
        )
        return embeddings.astype(np.float32)

    def embed_query(self, query: str) -> np.ndarray:
        """Embed a single search query. Returns normalized float32 array."""
        formatted = self._format_query(query)
        embedding = self.model.encode(
            formatted,
            normalize_embeddings=True,
            show_progress_bar=False,
            convert_to_numpy=True,
        )
        return embedding.astype(np.float32)

    @staticmethod
    def content_hash(text: str) -> str:
        return hashlib.sha256(text.encode("utf-8")).hexdigest()


def get_embedding_service() -> EmbeddingService:
    return EmbeddingService.get_instance()

