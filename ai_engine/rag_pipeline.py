"""
RAG Pipeline – retrieves relevant chunks from ChromaDB and passes them
together with the user question to Gemini for a grounded answer.
"""

import logging
from typing import List

from ai_engine.vector_store import VectorStore
from ai_engine.gemini_client import GeminiClient

logger = logging.getLogger(__name__)


class RAGPipeline:
    """
    Retrieval-Augmented Generation pipeline.

    Flow:
        1. Embed the user question using the same sentence-transformer model.
        2. Retrieve top-k relevant chunks from ChromaDB for the given paper IDs.
        3. Pass the chunks as context to Gemini.
        4. Return Gemini's grounded answer.
    """

    def __init__(self, top_k: int = 5):
        self._vector_store = VectorStore()
        self._gemini = GeminiClient()
        self._top_k = top_k

    def answer(self, question: str, paper_ids: List[str]) -> str:
        """
        Retrieve relevant context and generate an answer.

        Args:
            question:  The user's natural language question.
            paper_ids: IDs of the papers to search for context.

        Returns:
            A grounded answer string from Gemini.
        """
        logger.info(
            "RAG query: '%s' across %d paper(s).", question, len(paper_ids)
        )
        chunks = self._vector_store.retrieve(
            query=question,
            paper_ids=paper_ids,
            top_k=self._top_k,
        )

        if not chunks:
            return (
                "I could not find relevant information in the selected papers "
                "to answer your question. Please try rephrasing or selecting "
                "different papers."
            )

        answer = self._gemini.rag_answer(question=question, context_chunks=chunks)
        logger.info("Generated answer (%d chars).", len(answer))
        return answer
