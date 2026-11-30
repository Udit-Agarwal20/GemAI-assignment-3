"""
SYNAPSE AI — FastAPI Backend Entry Point
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware

from app.core.config import settings
from app.core.logging import setup_logging
from app.db.session import init_db
from app.db.qdrant import init_qdrant

from app.api.v1 import (
    auth, workspaces, chat, conversations,
    documents, ingestion, concepts, quizzes,
    practice, mastery, analytics, notes, health, settings as settings_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    await init_db()
    await init_qdrant()
    yield


def create_app() -> FastAPI:
    app = FastAPI(
        title="SYNAPSE AI API",
        description="Advanced RAG-powered AI learning platform",
        version="1.0.0",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Routers
    prefix = "/api/v1"
    app.include_router(health.router, prefix=prefix, tags=["Health"])
    app.include_router(auth.router, prefix=f"{prefix}/auth", tags=["Auth"])
    app.include_router(workspaces.router, prefix=f"{prefix}/workspaces", tags=["Workspaces"])
    app.include_router(chat.router, prefix=f"{prefix}/chat", tags=["Chat"])
    app.include_router(conversations.router, prefix=f"{prefix}/conversations", tags=["Conversations"])
    app.include_router(documents.router, prefix=f"{prefix}/documents", tags=["Documents"])
    app.include_router(ingestion.router, prefix=f"{prefix}/ingestion", tags=["Ingestion"])
    app.include_router(concepts.router, prefix=f"{prefix}/concepts", tags=["Concepts"])
    app.include_router(quizzes.router, prefix=f"{prefix}/quizzes", tags=["Quizzes"])
    app.include_router(practice.router, prefix=f"{prefix}/practice", tags=["Practice"])
    app.include_router(mastery.router, prefix=f"{prefix}/mastery", tags=["Mastery"])
    app.include_router(analytics.router, prefix=f"{prefix}/analytics", tags=["Analytics"])
    app.include_router(notes.router, prefix=f"{prefix}/notes", tags=["Notes"])
    app.include_router(settings_router.router, prefix=f"{prefix}/settings", tags=["Settings"])

    return app


app = create_app()

