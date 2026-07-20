# AI Research Assistant

A production-ready, full-stack AI-powered web application for uploading, understanding, and interacting with research papers using Retrieval-Augmented Generation (RAG), Google Gemini, and ChromaDB.

---

## Features

| Feature | Description |
|---|---|
| **PDF Upload** | Drag & drop or select multiple PDFs |
| **Auto Text Extraction** | PyMuPDF extracts text automatically on upload |
| **AI Summarisation** | Structured summary: Overview, Objectives, Methodology, Results, Conclusion, Future Work |
| **RAG Chat** | Chat with one or more papers using semantic retrieval + Gemini |
| **Keyword Extraction** | Extract key technical terms from any paper |
| **Simple Explanation** | Beginner-friendly plain-language explanation |
| **Paper Comparison** | Compare methodology, datasets, results in a Markdown table |
| **Literature Review** | Generate a full literature review across multiple papers |
| **Research Gap Detection** | Identify open problems and research opportunities |
| **Citation Generator** | APA, IEEE, and MLA citation formats |
| **Personal Notes** | Save and manage personal research notes |
| **Export** | Export summaries, reviews, chats and notes as text |
| **Conversation History** | All chat sessions are persisted and searchable |
| **Dark Mode** | Full dark/light mode toggle |
| **Responsive UI** | Works on desktop and tablet |

---

## Architecture

```
┌──────────────────────────────────────────┐
│               Browser (React)            │
│  Pages → Hooks → Services → axios        │
└───────────────┬──────────────────────────┘
                │ REST (JSON)
┌───────────────▼──────────────────────────┐
│          FastAPI Backend                 │
│  Routers → Services → Models/Schemas     │
│  SQLAlchemy ORM + SQLite                 │
└───────────────┬──────────────────────────┘
                │ Python imports
┌───────────────▼──────────────────────────┐
│           AI Engine Module               │
│  PDF Parser → Chunker → VectorStore      │
│  (ChromaDB + sentence-transformers)      │
│              ↓                           │
│         RAG Pipeline                    │
│              ↓                           │
│        GeminiClient (Gemini API)         │
└──────────────────────────────────────────┘
```

---

## Folder Structure

```
AI-Research-Assistant/
├── frontend/                   # React 18 + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Route-level page components
│   │   ├── hooks/              # Custom React hooks
│   │   ├── services/           # Axios API service layer
│   │   ├── context/            # Theme + Toast context providers
│   │   └── utils/              # Pure utility functions
│   ├── Dockerfile
│   └── package.json
│
├── backend/                    # FastAPI backend
│   ├── routers/                # API route handlers
│   ├── models/                 # SQLAlchemy ORM models
│   ├── schemas/                # Pydantic request/response schemas
│   ├── services/               # Business logic layer
│   ├── database/               # Async DB session + Base
│   ├── middleware/             # Request logging middleware
│   ├── config/                 # Pydantic settings
│   ├── utils/                  # File utilities
│   ├── main.py                 # FastAPI app entry point
│   ├── requirements.txt
│   └── Dockerfile
│
├── ai_engine/                  # Standalone AI module
│   ├── pdf_parser.py           # PyMuPDF text extraction
│   ├── text_chunker.py         # Overlapping text chunking
│   ├── vector_store.py         # ChromaDB wrapper
│   ├── gemini_client.py        # Gemini API prompts
│   └── rag_pipeline.py         # End-to-end RAG pipeline
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Installation & Setup

> **First-Time Setup:** Backend dependencies (~120 packages including PyTorch) require **~1.5 GB** disk space and take ~5-10 minutes to install.

### Prerequisites

- Python 3.11+ (tested up to 3.14)
- Node.js 20+
- A Google Gemini API key ([get one here](https://aistudio.google.com/app/apikey))

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/AI-Research-Assistant.git
cd AI-Research-Assistant
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
DATABASE_URL=sqlite:///./research_assistant.db
CHROMA_DB_PATH=./chroma_db
UPLOAD_FOLDER=./uploads
CORS_ORIGIN=http://localhost:5173
```

### 3. Backend Setup

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Add ai_engine to PYTHONPATH and start the server
# Windows (PowerShell)
$env:PYTHONPATH = ".."
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# macOS/Linux
PYTHONPATH=.. uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at `http://localhost:8000`.

API docs: `http://localhost:8000/docs`

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`.

---

## Running with Docker

```bash
# Copy and fill in your .env first
cp .env.example .env

# Build and start all services
docker compose up --build

# Frontend: http://localhost:80
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

---

## API Documentation

The backend exposes full Swagger UI at `/docs` and ReDoc at `/redoc`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Service health check |
| POST | `/api/upload` | Upload one or more PDFs |
| GET | `/api/papers` | List all papers |
| GET | `/api/paper/{id}` | Get paper metadata |
| DELETE | `/api/paper/{id}` | Delete a paper |
| GET | `/api/paper/{id}/summary` | AI-generated summary |
| GET | `/api/paper/{id}/keywords` | Keyword extraction |
| GET | `/api/paper/{id}/explain` | Simple explanation |
| POST | `/api/paper/{id}/citation` | Citation (APA/IEEE/MLA) |
| POST | `/api/compare` | Compare multiple papers |
| POST | `/api/literature-review` | Generate literature review |
| POST | `/api/research-gaps` | Detect research gaps |
| POST | `/api/chat` | RAG-based Q&A |
| GET | `/api/history` | Conversation history |
| POST | `/api/notes` | Create a note |
| GET | `/api/notes` | List notes |
| DELETE | `/api/notes/{id}` | Delete a note |

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key | *(required)* |
| `DATABASE_URL` | SQLAlchemy DB URL | `sqlite:///./research_assistant.db` |
| `CHROMA_DB_PATH` | ChromaDB storage path | `./chroma_db` |
| `UPLOAD_FOLDER` | PDF upload directory | `./uploads` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |

---

## Future Improvements

- [ ] User authentication (JWT / OAuth2)
- [ ] Multi-tenancy with per-user paper isolation
- [ ] PDF preview in browser
- [ ] Export to PDF (using WeasyPrint or Puppeteer)
- [ ] Streaming chat responses (Server-Sent Events)
- [ ] Support for DOCX and TXT uploads
- [ ] Redis-based caching for AI results
- [ ] WebSocket real-time collaboration notes

---

## Screenshots

> *(Add screenshots of Dashboard, Chat, and Paper Details pages here)*

---

## Contributors

| Role | Suggested Ownership |
|---|---|
| Frontend Developer | `frontend/` |
| Backend Developer | `backend/` |
| AI/ML Engineer | `ai_engine/` |
| DevOps / Full-Stack | `docker-compose.yml`, `docs/`, `README.md` |

---

## License

MIT © 2024 AI Research Assistant
