"""
SYNAPSE AI — Qdrant Vector Store Initialization
"""
from qdrant_client import AsyncQdrantClient
from qdrant_client.models import (
    Distance, VectorParams, SparseVectorParams, SparseIndexParams,
    PayloadSchemaType, TextIndexParams, TokenizerType,
)
from app.core.config import settings
from app.core.logging import log

_client: AsyncQdrantClient | None = None


def get_qdrant() -> AsyncQdrantClient:
    if _client is None:
        raise RuntimeError("Qdrant client not initialized")
    return _client


async def init_qdrant() -> None:
    global _client

    kwargs: dict = {"url": settings.QDRANT_URL}
    if settings.QDRANT_API_KEY:
        kwargs["api_key"] = settings.QDRANT_API_KEY

    _client = AsyncQdrantClient(**kwargs)

    # Create collection if it doesn't exist
    collections = await _client.get_collections()
    names = [c.name for c in collections.collections]

    if settings.QDRANT_COLLECTION not in names:
        await _client.create_collection(
            collection_name=settings.QDRANT_COLLECTION,
            vectors_config={
                "dense": VectorParams(
                    size=settings.EMBEDDING_DIM,
                    distance=Distance.COSINE,
                    on_disk=False,
                )
            },
            sparse_vectors_config={
                "sparse": SparseVectorParams(
                    index=SparseIndexParams(on_disk=False)
                )
            },
        )

        # Create payload indexes for filtering
        for field, schema_type in [
            ("workspace_id", PayloadSchemaType.KEYWORD),
            ("document_id", PayloadSchemaType.KEYWORD),
            ("chunk_id", PayloadSchemaType.KEYWORD),
        ]:
            await _client.create_payload_index(
                collection_name=settings.QDRANT_COLLECTION,
                field_name=field,
                field_schema=schema_type,
            )

        log.info("qdrant_collection_created", collection=settings.QDRANT_COLLECTION)
    else:
        log.info("qdrant_collection_exists", collection=settings.QDRANT_COLLECTION)

