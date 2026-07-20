# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (React 18 + Vite)             │
│                                                          │
│  Pages       → Route-level components                   │
│  Hooks       → Stateful business logic                  │
│  Services    → Axios REST calls (no API in components)  │
│  Context     → ThemeContext, ToastContext                │
│  Utils       → Pure helper functions                    │
└────────────────────────┬────────────────────────────────┘
                         │  HTTP/REST (JSON)
                         │  Vite dev proxy → :8000
┌────────────────────────▼────────────────────────────────┐
│                 FastAPI Backend (:8000)                   │
│                                                          │
│  Routers   → HTTP handlers (thin, no business logic)    │
│  Services  → All business logic lives here              │
│  Models    → SQLAlchemy ORM (Paper, Note, ChatHistory)  │
│  Schemas   → Pydantic request/response validation       │
│  Database  → Async SQLAlchemy + SQLite (aiosqlite)      │
│  Config    → Pydantic Settings from .env                │
│  Middleware→ Request logging                            │
└────────────────────────┬────────────────────────────────┘
                         │  Python imports
┌────────────────────────▼────────────────────────────────┐
│                   AI Engine Module                       │
│                                                          │
│  pdf_parser.py    → PyMuPDF text + metadata extraction  │
│  text_chunker.py  → Overlapping text chunking           │
│  vector_store.py  → ChromaDB + sentence-transformers    │
│  gemini_client.py → All Gemini prompts                  │
│  rag_pipeline.py  → Orchestrates retrieval + generation │
└────────────────────────┬────────────────────────────────┘
                         │  REST API
┌────────────────────────▼────────────────────────────────┐
│                  Google Gemini API                       │
│           (gemini-1.5-flash model)                       │
└─────────────────────────────────────────────────────────┘
```

## RAG Pipeline Detail

```
User Question
     │
     ▼
sentence-transformers encode(question)
     │
     ▼
ChromaDB cosine similarity search
(filtered by selected paper_ids)
     │
     ▼
Top-5 relevant text chunks
     │
     ▼
Prompt construction:
  "Using ONLY the context below, answer: ..."
     │
     ▼
Gemini 1.5 Flash API call
     │
     ▼
Grounded answer returned to user
     │
     ▼
Stored in ChatHistory table (SQLite)
```

## Data Flow – PDF Upload

```
POST /api/upload  (multipart/form-data)
     │
     ▼
PaperService.upload_paper()
     ├─ Validate: must be PDF
     ├─ Save to disk: ./uploads/{uuid}_{filename}.pdf
     ├─ pdf_parser.extract_text_and_metadata()  ← PyMuPDF
     ├─ Persist Paper row in SQLite
     └─ VectorStore.index_paper()
          ├─ text_chunker.chunk_text()
          ├─ SentenceTransformer.encode(chunks)
          └─ ChromaDB.upsert(ids, embeddings, documents)
```

## Database Schema

```
papers
  id           TEXT  PK (UUID)
  filename     TEXT
  title        TEXT
  pages        INT
  upload_date  DATETIME
  filepath     TEXT

notes
  id           TEXT  PK (UUID)
  paper_id     TEXT  FK → papers.id  (nullable)
  content      TEXT
  created_at   DATETIME

chat_history
  id           TEXT  PK (UUID)
  question     TEXT
  answer       TEXT
  paper_ids    TEXT  (JSON-encoded list)
  timestamp    DATETIME
```

## Key Design Decisions

| Decision | Rationale |
|---|---|
| AI engine as separate module | Testable in isolation; different team member can own it |
| Async FastAPI + aiosqlite | Non-blocking I/O for upload & AI calls |
| Sentence-transformers (local) | No external embedding API costs; works offline |
| ChromaDB persistent | Embeddings survive restarts |
| Service layer | Business logic never leaks into HTTP handlers |
| No API calls in React components | All network calls go through `src/services/` |
| Pydantic settings | All config from `.env`; no hardcoded secrets |
