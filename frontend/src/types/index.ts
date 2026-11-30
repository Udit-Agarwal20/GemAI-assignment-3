// ============================================================
// SYNAPSE AI — Core Type Definitions
// ============================================================

// ---- Auth & Users ----
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ---- Workspace ----
export interface Workspace {
  id: string;
  name: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  documentCount: number;
  conversationCount: number;
}

// ---- Tutor Modes ----
export type TutorMode =
  | 'socratic'
  | 'deep_explanation'
  | 'quick_answer'
  | 'coding_tutor'
  | 'exam_prep'
  | 'eli5';

export const TUTOR_MODE_LABELS: Record<TutorMode, string> = {
  socratic: 'Socratic',
  deep_explanation: 'Deep Explanation',
  quick_answer: 'Quick Answer',
  coding_tutor: 'Coding Tutor',
  exam_prep: 'Exam Prep',
  eli5: 'ELI5',
};

export const TUTOR_MODE_DESCRIPTIONS: Record<TutorMode, string> = {
  socratic: 'Guided discovery through questions',
  deep_explanation: 'Structured, thorough explanations with examples',
  quick_answer: 'Direct, concise answers',
  coding_tutor: 'Code-focused tutoring with Monaco editor',
  exam_prep: 'Practice questions and exam-style revision',
  eli5: 'Simple explanations with real-world analogies',
};

// ---- Knowledge Scope ----
export type KnowledgeScope = 'knowledge_only' | 'hybrid';

// ---- Messages & Conversations ----
export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageStatus = 'pending' | 'streaming' | 'complete' | 'error';

export interface Citation {
  id: string;
  documentId: string;
  documentName: string;
  chunkId: string;
  excerpt: string;
  pageNumber?: number;
  sectionTitle?: string;
  score: number;
}

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  citations?: Citation[];
  followUpQuestions?: string[];
  tutorMode?: TutorMode;
  ragTrace?: RAGTrace;
  feedback?: 'positive' | 'negative';
  isBookmarked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  workspaceId: string;
  title: string;
  tutorMode: TutorMode;
  knowledgeScope: KnowledgeScope;
  selectedDocumentIds: string[];
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  lastMessage?: string;
}

// ---- Documents ----
export type DocumentStatus = 'pending' | 'processing' | 'indexed' | 'failed' | 'reindexing';
export type DocumentType = 'pdf' | 'docx' | 'txt' | 'md' | 'csv' | 'json' | 'note';

export interface Document {
  id: string;
  workspaceId: string;
  name: string;
  originalName: string;
  type: DocumentType;
  status: DocumentStatus;
  fileSize: number;
  pageCount?: number;
  chunkCount?: number;
  embeddingModel?: string;
  lastIndexedAt?: string;
  uploadedAt: string;
  folderId?: string;
  tags?: string[];
  errorMessage?: string;
}

export interface DocumentFolder {
  id: string;
  workspaceId: string;
  name: string;
  documentCount: number;
  createdAt: string;
}

export interface IngestionJob {
  id: string;
  documentId: string;
  status: 'queued' | 'processing' | 'complete' | 'failed';
  progress: number;
  currentStage?: string;
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
}

// ---- RAG Pipeline ----
export interface RAGChunk {
  id: string;
  documentId: string;
  documentName: string;
  content: string;
  pageNumber?: number;
  sectionTitle?: string;
  denseScore: number;
  sparseScore?: number;
  rerankScore?: number;
  finalRank: number;
}

export interface RAGTrace {
  queryId: string;
  originalQuery: string;
  rewrittenQuery?: string;
  documentsSearched: number;
  retrievalMethod: 'dense' | 'sparse' | 'hybrid';
  retrievedChunks: RAGChunk[];
  contextTokens: number;
  embeddingModel: string;
  generationModel: string;
  retrievalLatencyMs: number;
  generationLatencyMs: number;
  totalLatencyMs: number;
  rerankingEnabled: boolean;
  knowledgeScope: KnowledgeScope;
}

// ---- Concepts & Knowledge Graph ----
export type ConceptRelationType =
  | 'prerequisite_of'
  | 'part_of'
  | 'related_to'
  | 'example_of'
  | 'depends_on';

export interface Concept {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  documentIds: string[];
  masteryScore?: number;
  x?: number;
  y?: number;
}

export interface ConceptRelation {
  id: string;
  sourceId: string;
  targetId: string;
  type: ConceptRelationType;
  evidence?: string;
  documentId?: string;
}

// ---- Practice & Assessment ----
export type QuestionType =
  | 'multiple_choice'
  | 'short_answer'
  | 'coding'
  | 'conceptual'
  | 'fill_in_blank';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface QuizQuestion {
  id: string;
  quizId: string;
  type: QuestionType;
  content: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  difficulty: DifficultyLevel;
  citations?: Citation[];
  points: number;
}

export interface Quiz {
  id: string;
  workspaceId: string;
  title: string;
  documentIds: string[];
  questions: QuizQuestion[];
  difficulty: DifficultyLevel;
  createdAt: string;
}

export interface StudentAttempt {
  id: string;
  questionId: string;
  answer: string;
  isCorrect: boolean;
  score: number;
  hintsUsed: number;
  timeTakenSeconds: number;
  createdAt: string;
}

export interface QuizSession {
  id: string;
  quizId: string;
  attempts: StudentAttempt[];
  score: number;
  totalPoints: number;
  startedAt: string;
  completedAt?: string;
}

// ---- Mastery & Learning ----
export interface TopicMastery {
  topicId: string;
  topicName: string;
  score: number; // 0-100
  questionsAttempted: number;
  correctAnswers: number;
  hintsUsed: number;
  lastPracticed?: string;
  nextReviewAt?: string;
  difficulty: DifficultyLevel;
}

export interface LearnerProfile {
  userId: string;
  workspaceId: string;
  preferredExplanationLevel: DifficultyLevel;
  learningObjectives: string[];
  subjects: string[];
  topicMastery: TopicMastery[];
  totalQuestionsAttempted: number;
  overallAccuracy: number;
  studySessions: number;
  totalStudyMinutes: number;
}

// ---- Notes & Bookmarks ----
export interface StudyNote {
  id: string;
  workspaceId: string;
  title: string;
  content: string;
  sourceMessageId?: string;
  documentIds?: string[];
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

// ---- Analytics ----
export interface DailyActivity {
  date: string;
  questionsAttempted: number;
  correctAnswers: number;
  studyMinutes: number;
  documentsAdded: number;
}

export interface AnalyticsSummary {
  totalSessions: number;
  totalQuestionsAttempted: number;
  overallAccuracy: number;
  averageSessionMinutes: number;
  documentsIndexed: number;
  topicsStudied: number;
  revisionDue: number;
  streakDays: number;
  dailyActivity: DailyActivity[];
  topicMastery: TopicMastery[];
}

// ---- UI State ----
export type Theme = 'dark' | 'light';
export type SidebarModule =
  | 'overview'
  | 'tutor'
  | 'knowledge'
  | 'practice'
  | 'concepts'
  | 'roadmap'
  | 'progress'
  | 'notes'
  | 'settings';

export interface UIState {
  theme: Theme;
  sidebarCollapsed: boolean;
  rightPanelOpen: boolean;
  commandPaletteOpen: boolean;
  activeModule: SidebarModule;
  activeConversationId: string | null;
  activeWorkspaceId: string | null;
}

// ---- API ----
export interface APIError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface StreamChunk {
  type: 'token' | 'citation' | 'follow_up' | 'trace' | 'done' | 'error';
  content?: string;
  citations?: Citation[];
  followUpQuestions?: string[];
  trace?: RAGTrace;
  error?: string;
}

