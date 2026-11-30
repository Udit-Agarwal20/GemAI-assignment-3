"""
SYNAPSE AI — SQLAlchemy Models
"""
import uuid
from datetime import datetime
from typing import Optional, List
from sqlalchemy import (
    Column, String, Text, Integer, Float, Boolean,
    DateTime, ForeignKey, Enum, JSON, Index, UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import DeclarativeBase, relationship
from sqlalchemy.sql import func
import enum


class Base(DeclarativeBase):
    pass


def gen_uuid() -> str:
    return str(uuid.uuid4())


# ─── Enums ────────────────────────────────────────────────────────────────────

class DocumentStatusEnum(str, enum.Enum):
    pending = "pending"
    processing = "processing"
    indexed = "indexed"
    failed = "failed"
    reindexing = "reindexing"


class DocumentTypeEnum(str, enum.Enum):
    pdf = "pdf"
    docx = "docx"
    txt = "txt"
    md = "md"
    csv = "csv"
    json = "json"
    note = "note"


class TutorModeEnum(str, enum.Enum):
    socratic = "socratic"
    deep_explanation = "deep_explanation"
    quick_answer = "quick_answer"
    coding_tutor = "coding_tutor"
    exam_prep = "exam_prep"
    eli5 = "eli5"


class KnowledgeScopeEnum(str, enum.Enum):
    knowledge_only = "knowledge_only"
    hybrid = "hybrid"


class DifficultyEnum(str, enum.Enum):
    beginner = "beginner"
    intermediate = "intermediate"
    advanced = "advanced"


class QuestionTypeEnum(str, enum.Enum):
    multiple_choice = "multiple_choice"
    short_answer = "short_answer"
    coding = "coding"
    conceptual = "conceptual"
    fill_in_blank = "fill_in_blank"


class ConceptRelationTypeEnum(str, enum.Enum):
    prerequisite_of = "prerequisite_of"
    part_of = "part_of"
    related_to = "related_to"
    example_of = "example_of"
    depends_on = "depends_on"


# ─── Models ───────────────────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=gen_uuid)
    email = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    workspaces = relationship("Workspace", back_populates="owner", cascade="all, delete-orphan")


class Workspace(Base):
    __tablename__ = "workspaces"
    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    owner = relationship("User", back_populates="workspaces")
    documents = relationship("Document", back_populates="workspace", cascade="all, delete-orphan")
    conversations = relationship("Conversation", back_populates="workspace", cascade="all, delete-orphan")
    folders = relationship("DocumentFolder", back_populates="workspace", cascade="all, delete-orphan")
    quizzes = relationship("Quiz", back_populates="workspace", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="workspace", cascade="all, delete-orphan")
    concepts = relationship("Concept", back_populates="workspace", cascade="all, delete-orphan")
    topic_mastery = relationship("TopicMastery", back_populates="workspace", cascade="all, delete-orphan")

    __table_args__ = (Index("ix_workspaces_user_id", "user_id"),)


class DocumentFolder(Base):
    __tablename__ = "document_folders"
    id = Column(String, primary_key=True, default=gen_uuid)
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    workspace = relationship("Workspace", back_populates="folders")
    documents = relationship("Document", back_populates="folder")


class Document(Base):
    __tablename__ = "documents"
    id = Column(String, primary_key=True, default=gen_uuid)
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)
    folder_id = Column(String, ForeignKey("document_folders.id", ondelete="SET NULL"), nullable=True)
    name = Column(String, nullable=False)
    original_name = Column(String, nullable=False)
    type = Column(Enum(DocumentTypeEnum), nullable=False)
    status = Column(Enum(DocumentStatusEnum), default=DocumentStatusEnum.pending, nullable=False)
    file_size = Column(Integer, nullable=False)
    file_path = Column(String, nullable=True)
    page_count = Column(Integer, nullable=True)
    chunk_count = Column(Integer, nullable=True)
    embedding_model = Column(String, nullable=True)
    content_hash = Column(String, nullable=True, unique=True)
    error_message = Column(Text, nullable=True)
    last_indexed_at = Column(DateTime(timezone=True), nullable=True)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    workspace = relationship("Workspace", back_populates="documents")
    folder = relationship("DocumentFolder", back_populates="documents")
    ingestion_jobs = relationship("IngestionJob", back_populates="document", cascade="all, delete-orphan")

    __table_args__ = (
        Index("ix_documents_workspace_id", "workspace_id"),
        Index("ix_documents_status", "status"),
    )


class IngestionJob(Base):
    __tablename__ = "ingestion_jobs"
    id = Column(String, primary_key=True, default=gen_uuid)
    document_id = Column(String, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    status = Column(String, default="queued", nullable=False)
    progress = Column(Float, default=0.0)
    current_stage = Column(String, nullable=True)
    error_message = Column(Text, nullable=True)
    started_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    document = relationship("Document", back_populates="ingestion_jobs")


class Conversation(Base):
    __tablename__ = "conversations"
    id = Column(String, primary_key=True, default=gen_uuid)
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False, default="New Conversation")
    tutor_mode = Column(Enum(TutorModeEnum), default=TutorModeEnum.socratic)
    knowledge_scope = Column(Enum(KnowledgeScopeEnum), default=KnowledgeScopeEnum.hybrid)
    selected_document_ids = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    workspace = relationship("Workspace", back_populates="conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan", order_by="Message.created_at")

    __table_args__ = (Index("ix_conversations_workspace_id", "workspace_id"),)


class Message(Base):
    __tablename__ = "messages"
    id = Column(String, primary_key=True, default=gen_uuid)
    conversation_id = Column(String, ForeignKey("conversations.id", ondelete="CASCADE"), nullable=False)
    role = Column(String, nullable=False)  # user | assistant | system
    content = Column(Text, nullable=False)
    tutor_mode = Column(String, nullable=True)
    citations = Column(JSON, default=list)
    follow_up_questions = Column(JSON, default=list)
    rag_trace = Column(JSON, nullable=True)
    feedback = Column(String, nullable=True)
    is_bookmarked = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    conversation = relationship("Conversation", back_populates="messages")

    __table_args__ = (Index("ix_messages_conversation_id", "conversation_id"),)


class Concept(Base):
    __tablename__ = "concepts"
    id = Column(String, primary_key=True, default=gen_uuid)
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    document_ids = Column(JSON, default=list)
    pos_x = Column(Float, nullable=True)
    pos_y = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    workspace = relationship("Workspace", back_populates="concepts")
    source_relations = relationship("ConceptRelation", foreign_keys="ConceptRelation.source_id", cascade="all, delete-orphan")
    target_relations = relationship("ConceptRelation", foreign_keys="ConceptRelation.target_id", cascade="all, delete-orphan")


class ConceptRelation(Base):
    __tablename__ = "concept_relations"
    id = Column(String, primary_key=True, default=gen_uuid)
    source_id = Column(String, ForeignKey("concepts.id", ondelete="CASCADE"), nullable=False)
    target_id = Column(String, ForeignKey("concepts.id", ondelete="CASCADE"), nullable=False)
    relation_type = Column(Enum(ConceptRelationTypeEnum), nullable=False)
    evidence = Column(Text, nullable=True)
    document_id = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Quiz(Base):
    __tablename__ = "quizzes"
    id = Column(String, primary_key=True, default=gen_uuid)
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    document_ids = Column(JSON, default=list)
    difficulty = Column(Enum(DifficultyEnum), default=DifficultyEnum.intermediate)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    workspace = relationship("Workspace", back_populates="quizzes")
    questions = relationship("QuizQuestion", back_populates="quiz", cascade="all, delete-orphan")


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"
    id = Column(String, primary_key=True, default=gen_uuid)
    quiz_id = Column(String, ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False)
    type = Column(Enum(QuestionTypeEnum), nullable=False)
    content = Column(Text, nullable=False)
    options = Column(JSON, nullable=True)
    correct_answer = Column(Text, nullable=True)
    explanation = Column(Text, nullable=True)
    difficulty = Column(Enum(DifficultyEnum), default=DifficultyEnum.intermediate)
    citations = Column(JSON, default=list)
    points = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    quiz = relationship("Quiz", back_populates="questions")


class StudentAttempt(Base):
    __tablename__ = "student_attempts"
    id = Column(String, primary_key=True, default=gen_uuid)
    question_id = Column(String, ForeignKey("quiz_questions.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)
    answer = Column(Text, nullable=False)
    is_correct = Column(Boolean, nullable=False)
    score = Column(Float, default=0.0)
    hints_used = Column(Integer, default=0)
    time_taken_seconds = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (Index("ix_attempts_user_workspace", "user_id", "workspace_id"),)


class TopicMastery(Base):
    __tablename__ = "topic_mastery"
    id = Column(String, primary_key=True, default=gen_uuid)
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    topic_name = Column(String, nullable=False)
    score = Column(Float, default=0.0)
    questions_attempted = Column(Integer, default=0)
    correct_answers = Column(Integer, default=0)
    hints_used = Column(Integer, default=0)
    last_practiced = Column(DateTime(timezone=True), nullable=True)
    next_review_at = Column(DateTime(timezone=True), nullable=True)
    difficulty = Column(Enum(DifficultyEnum), default=DifficultyEnum.intermediate)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    workspace = relationship("Workspace", back_populates="topic_mastery")

    __table_args__ = (
        UniqueConstraint("workspace_id", "user_id", "topic_name", name="uq_mastery_topic"),
        Index("ix_mastery_user_workspace", "user_id", "workspace_id"),
    )


class Note(Base):
    __tablename__ = "notes"
    id = Column(String, primary_key=True, default=gen_uuid)
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False, default="")
    source_message_id = Column(String, nullable=True)
    document_ids = Column(JSON, default=list)
    tags = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    workspace = relationship("Workspace", back_populates="notes")

    __table_args__ = (Index("ix_notes_user_workspace", "user_id", "workspace_id"),)


class RetrievalTrace(Base):
    __tablename__ = "retrieval_traces"
    id = Column(String, primary_key=True, default=gen_uuid)
    message_id = Column(String, ForeignKey("messages.id", ondelete="CASCADE"), nullable=False)
    workspace_id = Column(String, nullable=False)
    original_query = Column(Text, nullable=False)
    rewritten_query = Column(Text, nullable=True)
    retrieval_method = Column(String, nullable=False)
    retrieved_chunks = Column(JSON, default=list)
    context_tokens = Column(Integer, nullable=True)
    embedding_model = Column(String, nullable=True)
    generation_model = Column(String, nullable=True)
    retrieval_latency_ms = Column(Integer, nullable=True)
    generation_latency_ms = Column(Integer, nullable=True)
    total_latency_ms = Column(Integer, nullable=True)
    reranking_enabled = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

