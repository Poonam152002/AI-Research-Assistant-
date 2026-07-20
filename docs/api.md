# API Reference

Base URL (development): `http://localhost:8000`

Interactive docs: `http://localhost:8000/docs` (Swagger UI)
Alternative docs: `http://localhost:8000/redoc`

---

## Health

### `GET /health`
Returns service health status.

**Response**
```json
{ "status": "ok", "version": "1.0.0" }
```

---

## Papers

### `POST /api/upload`
Upload one or more PDF research papers.

**Content-Type:** `multipart/form-data`  
**Field:** `files` (one or more PDF files)

**Response** `201`
```json
[
  {
    "id": "uuid",
    "filename": "paper.pdf",
    "title": "Extracted Title",
    "pages": 12,
    "upload_date": "2024-01-01T10:00:00",
    "filepath": "./uploads/uuid_paper.pdf"
  }
]
```

---

### `GET /api/papers`
Returns all uploaded papers ordered by upload date (newest first).

**Response** `200` — Array of paper objects.

---

### `GET /api/paper/{id}`
Returns metadata for a single paper.

---

### `DELETE /api/paper/{id}`
Deletes a paper, its file, and its vector index.  
**Response** `204 No Content`

---

### `GET /api/paper/{id}/summary`
Generates an AI structured summary.

**Response**
```json
{ "paper_id": "uuid", "summary": "## Overview\n..." }
```

---

### `GET /api/paper/{id}/keywords`
Extracts key technical terms.

**Response**
```json
{ "paper_id": "uuid", "keywords": ["deep learning", "transformer", "attention"] }
```

---

### `GET /api/paper/{id}/explain`
Explains the paper in beginner-friendly language.

**Response**
```json
{ "paper_id": "uuid", "explanation": "This paper is about..." }
```

---

### `POST /api/paper/{id}/citation`
Generates a citation in the requested format.

**Body**
```json
{ "paper_id": "uuid", "style": "APA" }
```
`style` must be one of: `APA`, `IEEE`, `MLA`

**Response**
```json
{ "paper_id": "uuid", "style": "APA", "citation": "Author, A. (2024). Title. Journal." }
```

---

### `POST /api/compare`
Compares two or more papers in a Markdown table.

**Body**
```json
{ "paper_ids": ["uuid1", "uuid2"] }
```

**Response**
```json
{ "comparison_table": "| Aspect | Paper1 | Paper2 |\n|---|---|---|\n..." }
```

---

### `POST /api/literature-review`
Generates a structured literature review.

**Body**
```json
{ "paper_ids": ["uuid1", "uuid2", "uuid3"] }
```

**Response**
```json
{ "review": "## Introduction\n..." }
```

---

### `POST /api/research-gaps`
Identifies research gaps across the provided papers.

**Body**
```json
{ "paper_ids": ["uuid1", "uuid2"] }
```

**Response**
```json
{ "gaps": "1. Gap one\n2. Gap two\n..." }
```

---

## Chat

### `POST /api/chat`
Answers a question using RAG over the specified papers.

**Body**
```json
{
  "question": "What methodology was used?",
  "paper_ids": ["uuid1", "uuid2"]
}
```

**Response**
```json
{
  "id": "uuid",
  "question": "What methodology was used?",
  "answer": "The paper uses a transformer-based approach...",
  "timestamp": "2024-01-01T10:05:00"
}
```

---

### `GET /api/history`
Returns the last 100 conversation entries.

---

## Notes

### `POST /api/notes`
Creates a new note.

**Body**
```json
{ "content": "Interesting finding about methodology", "paper_id": "uuid" }
```
`paper_id` is optional.

**Response** `201` — Note object.

---

### `GET /api/notes`
Returns all notes. Optional query param: `?paper_id=uuid`

---

### `DELETE /api/notes/{id}`
Deletes a note.  
**Response** `204 No Content`

---

## Error Responses

All errors follow FastAPI's standard format:

```json
{ "detail": "Human-readable error message" }
```

| Status | Meaning |
|---|---|
| 400 | Bad request (validation error) |
| 404 | Resource not found |
| 422 | Unprocessable entity (schema validation) |
| 500 | Internal server error |
