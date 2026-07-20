"""
Chat service – handles RAG-based Q&A and persists conversation history.
"""

import json
import logging
import uuid
from datetime import datetime
from typing import List

from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from models.models import ChatHistory
from schemas.schemas import ChatRequest, ChatResponse

logger = logging.getLogger(__name__)


class ChatService:
    """Manages RAG-based chat and conversation history."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def chat(self, request: ChatRequest) -> ChatResponse:
        """Answer a question using RAG over the specified papers."""
        if not request.paper_ids:
            raise HTTPException(
                status_code=400,
                detail="At least one paper_id must be provided for chat.",
            )

        from ai_engine.rag_pipeline import RAGPipeline
        pipeline = RAGPipeline()
        answer = pipeline.answer(
            question=request.question,
            paper_ids=request.paper_ids,
        )

        entry = ChatHistory(
            id=str(uuid.uuid4()),
            question=request.question,
            answer=answer,
            paper_ids=json.dumps(request.paper_ids),
            timestamp=datetime.utcnow(),
        )
        self.db.add(entry)
        await self.db.flush()
        logger.info("Saved chat history entry %s.", entry.id)

        return ChatResponse(
            id=entry.id,
            question=entry.question,
            answer=entry.answer,
            timestamp=entry.timestamp,
        )

    async def get_history(self) -> List[ChatResponse]:
        result = await self.db.execute(
            select(ChatHistory).order_by(ChatHistory.timestamp.desc()).limit(100)
        )
        rows = result.scalars().all()
        return [
            ChatResponse(
                id=r.id,
                question=r.question,
                answer=r.answer,
                timestamp=r.timestamp,
            )
            for r in rows
        ]
