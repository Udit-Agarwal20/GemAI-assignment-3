import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../index';
import type {
  User,
  Workspace,
  Conversation,
  Message,
  Document,
  DocumentFolder,
  IngestionJob,
  Quiz,
  QuizSession,
  TopicMastery,
  LearnerProfile,
  AnalyticsSummary,
  StudyNote,
  Concept,
  ConceptRelation,
  PaginatedResponse,
  TutorMode,
  KnowledgeScope,
  DifficultyLevel,
} from '@/types';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    'User',
    'Workspace',
    'Conversation',
    'Message',
    'Document',
    'IngestionJob',
    'Quiz',
    'Mastery',
    'Profile',
    'Analytics',
    'Note',
    'Concept',
  ],
  endpoints: (builder) => ({
    // --- Auth ---
    login: builder.mutation<{ user: User; token: string }, { email: string; password: string }>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation<{ user: User; token: string }, { name: string; email: string; password: string }>({
      query: (data) => ({
        url: '/auth/register',
        method: 'POST',
        body: data,
      }),
    }),
    getMe: builder.query<User, void>({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),

    // --- Workspaces ---
    getWorkspaces: builder.query<Workspace[], void>({
      query: () => '/workspaces',
      providesTags: ['Workspace'],
    }),
    createWorkspace: builder.mutation<Workspace, { name: string; description?: string }>({
      query: (data) => ({ url: '/workspaces', method: 'POST', body: data }),
      invalidatesTags: ['Workspace'],
    }),
    updateWorkspace: builder.mutation<Workspace, { id: string; name?: string; description?: string }>({
      query: ({ id, ...data }) => ({ url: `/workspaces/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: ['Workspace'],
    }),
    deleteWorkspace: builder.mutation<void, string>({
      query: (id) => ({ url: `/workspaces/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Workspace'],
    }),

    // --- Conversations ---
    getConversations: builder.query<PaginatedResponse<Conversation>, { workspaceId: string; page?: number }>({
      query: ({ workspaceId, page = 1 }) => `/conversations?workspace_id=${workspaceId}&page=${page}`,
      providesTags: ['Conversation'],
    }),
    getConversation: builder.query<Conversation, string>({
      query: (id) => `/conversations/${id}`,
      providesTags: ['Conversation'],
    }),
    createConversation: builder.mutation<Conversation, {
      workspaceId: string;
      title?: string;
      tutorMode?: TutorMode;
      knowledgeScope?: KnowledgeScope;
      selectedDocumentIds?: string[];
    }>({
      query: (data) => ({ url: '/conversations', method: 'POST', body: data }),
      invalidatesTags: ['Conversation'],
    }),
    updateConversation: builder.mutation<Conversation, { id: string; title?: string; tutorMode?: TutorMode }>({
      query: ({ id, ...data }) => ({ url: `/conversations/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: ['Conversation'],
    }),
    deleteConversation: builder.mutation<void, string>({
      query: (id) => ({ url: `/conversations/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Conversation'],
    }),
    getMessages: builder.query<Message[], string>({
      query: (conversationId) => `/conversations/${conversationId}/messages`,
      providesTags: ['Message'],
    }),

    // --- Documents ---
    getDocuments: builder.query<PaginatedResponse<Document>, { workspaceId: string; folderId?: string; page?: number; search?: string }>({
      query: ({ workspaceId, folderId, page = 1, search }) => {
        const params = new URLSearchParams({ workspace_id: workspaceId, page: String(page) });
        if (folderId) params.set('folder_id', folderId);
        if (search) params.set('search', search);
        return `/documents?${params}`;
      },
      providesTags: ['Document'],
    }),
    getDocument: builder.query<Document, string>({
      query: (id) => `/documents/${id}`,
      providesTags: ['Document'],
    }),
    deleteDocument: builder.mutation<void, string>({
      query: (id) => ({ url: `/documents/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Document', 'IngestionJob'],
    }),
    reindexDocument: builder.mutation<IngestionJob, string>({
      query: (id) => ({ url: `/documents/${id}/reindex`, method: 'POST' }),
      invalidatesTags: ['Document', 'IngestionJob'],
    }),
    getIngestionJob: builder.query<IngestionJob, string>({
      query: (id) => `/ingestion/${id}`,
      providesTags: ['IngestionJob'],
    }),
    getFolders: builder.query<DocumentFolder[], string>({
      query: (workspaceId) => `/documents/folders?workspace_id=${workspaceId}`,
      providesTags: ['Document'],
    }),

    // --- Practice ---
    generateQuiz: builder.mutation<Quiz, {
      workspaceId: string;
      documentIds: string[];
      difficulty?: DifficultyLevel;
      questionCount?: number;
      topics?: string[];
    }>({
      query: (data) => ({ url: '/quizzes/generate', method: 'POST', body: data }),
      invalidatesTags: ['Quiz'],
    }),
    getQuizzes: builder.query<Quiz[], string>({
      query: (workspaceId) => `/quizzes?workspace_id=${workspaceId}`,
      providesTags: ['Quiz'],
    }),
    submitAttempt: builder.mutation<{ isCorrect: boolean; score: number; explanation: string }, {
      questionId: string;
      answer: string;
      hintsUsed: number;
      timeTakenSeconds: number;
    }>({
      query: (data) => ({ url: '/practice/submit', method: 'POST', body: data }),
      invalidatesTags: ['Mastery'],
    }),

    // --- Mastery ---
    getMastery: builder.query<TopicMastery[], string>({
      query: (workspaceId) => `/mastery?workspace_id=${workspaceId}`,
      providesTags: ['Mastery'],
    }),
    getLearnerProfile: builder.query<LearnerProfile, string>({
      query: (workspaceId) => `/mastery/profile?workspace_id=${workspaceId}`,
      providesTags: ['Profile'],
    }),

    // --- Analytics ---
    getAnalytics: builder.query<AnalyticsSummary, { workspaceId: string; days?: number }>({
      query: ({ workspaceId, days = 30 }) => `/analytics?workspace_id=${workspaceId}&days=${days}`,
      providesTags: ['Analytics'],
    }),

    // --- Notes ---
    getNotes: builder.query<StudyNote[], string>({
      query: (workspaceId) => `/notes?workspace_id=${workspaceId}`,
      providesTags: ['Note'],
    }),
    createNote: builder.mutation<StudyNote, Partial<StudyNote>>({
      query: (data) => ({ url: '/notes', method: 'POST', body: data }),
      invalidatesTags: ['Note'],
    }),
    updateNote: builder.mutation<StudyNote, { id: string } & Partial<StudyNote>>({
      query: ({ id, ...data }) => ({ url: `/notes/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: ['Note'],
    }),
    deleteNote: builder.mutation<void, string>({
      query: (id) => ({ url: `/notes/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Note'],
    }),

    // --- Concepts ---
    getConcepts: builder.query<{ concepts: Concept[]; relations: ConceptRelation[] }, string>({
      query: (workspaceId) => `/concepts?workspace_id=${workspaceId}`,
      providesTags: ['Concept'],
    }),
    generateConcepts: builder.mutation<{ concepts: Concept[]; relations: ConceptRelation[] }, { workspaceId: string; documentIds: string[] }>({
      query: (data) => ({ url: '/concepts/generate', method: 'POST', body: data }),
      invalidatesTags: ['Concept'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetMeQuery,
  useGetWorkspacesQuery,
  useCreateWorkspaceMutation,
  useUpdateWorkspaceMutation,
  useDeleteWorkspaceMutation,
  useGetConversationsQuery,
  useGetConversationQuery,
  useCreateConversationMutation,
  useUpdateConversationMutation,
  useDeleteConversationMutation,
  useGetMessagesQuery,
  useGetDocumentsQuery,
  useGetDocumentQuery,
  useDeleteDocumentMutation,
  useReindexDocumentMutation,
  useGetIngestionJobQuery,
  useGetFoldersQuery,
  useGenerateQuizMutation,
  useGetQuizzesQuery,
  useSubmitAttemptMutation,
  useGetMasteryQuery,
  useGetLearnerProfileQuery,
  useGetAnalyticsQuery,
  useGetNotesQuery,
  useCreateNoteMutation,
  useUpdateNoteMutation,
  useDeleteNoteMutation,
  useGetConceptsQuery,
  useGenerateConceptsMutation,
} = apiSlice;

