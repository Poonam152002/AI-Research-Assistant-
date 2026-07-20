"""
Vector Store – wraps ChromaDB to persist and retrieve paper embeddings.

Uses sentence-transformers for local embeddings so that no external
embedding API is required.
"""

import logging
import os
from typing import List

import chromadb
from chromadb.config import Settings as ChromaSettings
from sentence_transformers import SentenceTransformer

from config.settings import settings
from ai_engine.text_chunker import chunk_text

logger = logging.getLogger(__name__)

_COLLECTION_NAME = "research_papers"
_EMBED_MODEL = "all-MiniLM-L6-v2"


class VectorStore:
    """Singleton-style wrapper around ChromaDB."""

    _client: chromadb.ClientAPI = None
    _model: SentenceTransformer = None

    def __init__(self):
        if VectorStore._client is None:
            os.makedirs(settings.CHROMA_DB_PATH, exist_ok=True)
            VectorStore._client = chromadb.PersistentClient(
                path=settings.CHROMA_DB_PATH,
                settings=ChromaSettings(anonymized_telemetry=False),
            )
            logger.info("ChromaDB client initialised at %s", settings.CHROMA_DB_PATH)

        if VectorStore._model is None:
            VectorStore._model = SentenceTransformer(_EMBED_MODEL)
            logger.info("Embedding model '%s' loaded.", _EMBED_MODEL)

        self._collection = VectorStore._client.get_or_create_collection(
            name=_COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )

    def index_paper(self, paper_id: str, text: str) -> None:
        """Chunk *text*, embed each chunk, and store in ChromaDB."""
        chunks = chunk_text(text)
        if not chunks:
            logger.warning("No text to index for paper %s.", paper_id)
            return

        embeddings = VectorStore._model.encode(chunks, show_progress_bar=False).tolist()
        ids = [f"{paper_id}_chunk_{i}" for i in range(len(chunks))]
        metadatas = [{"paper_id": paper_id, "chunk_index": i} for i in range(len(chunks))]

        # ChromaDB upsert handles re-indexing gracefully
        self._collection.upsert(
            ids=ids,
            embeddings=embeddings,
            documents=chunks,
            metadatas=metadatas,
        )
        logger.info("Indexed %d chunks for paper %s.", len(chunks), paper_id)

    def retrieve(
        self,
        query: str,
        paper_ids: List[str],
        top_k: int = 5,
    ) -> List[str]:
        """
        Retrieve the *top_k* most relevant chunks from the given papers
        for the provided *query*.
        """
        if not paper_ids:
            return []

        query_embedding = VectorStore._model.encode([query], show_progress_bar=False).tolist()

        where_filter = (
            {"paper_id": {"$in": paper_ids}}
            if len(paper_ids) > 1
            else {"paper_id": paper_ids[0]}
        )

        results = self._collection.query(
            query_embeddings=query_embedding,
            n_results=min(top_k, self._collection.count() or 1),
            where=where_filter,
            include=["documents"],
        )
        documents = results.get("documents", [[]])[0]
        return documents

    def delete_paper(self, paper_id: str) -> None:
        """Remove all chunks belonging to *paper_id* from ChromaDB."""
        existing = self._collection.get(where={"paper_id": paper_id})
        ids_to_delete = existing.get("ids", [])
        if ids_to_delete:
            self._collection.delete(ids=ids_to_delete)
            logger.info("Deleted %d chunks for paper %s.", len(ids_to_delete), paper_id)
