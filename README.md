# SYNAPSE AI

SYNAPSE AI is a prototype for a Gemini-powered study workspace. It is designed to help learners ask questions about their study materials, review the sources behind an answer, and practice what they have learned.

## Run the frontend locally

Install Node.js and npm, then run these commands from the repository root.

```sh
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) or the URL printed by Vite if that port is occupied. The landing and sign-in screens are available in the frontend preview.

## Project structure

| Directory | Contents |
| --- | --- |
| [`frontend/`](frontend/) | React and TypeScript interface for the tutor, knowledge library, concept atlas, practice, notes, and progress screens. |
| [`backend/`](backend/) | FastAPI application, SQLAlchemy models, authentication and chat handlers, and services for chunking, embedding, retrieval, and Gemini generation. |

The retrieval pipeline is designed to combine semantic search with lexical matching and use the retrieved passages as context for Gemini. PostgreSQL stores application data, and Qdrant stores searchable vectors.

## Current status

The backend entry point imports API route modules that still need to be implemented, including workspaces, conversations, documents, and ingestion. Sign-in, document uploads, and AI tutoring require a running backend. Backend configuration is defined in [`backend/app/core/config.py`](backend/app/core/config.py), including `DATABASE_URL`, `QDRANT_URL`, and `GEMINI_API_KEY`.

The frontend dev server and Vite bundling have been verified. The production build script also runs TypeScript checks, which currently report unused declarations and missing Vite environment types.
