"""Chat router – RAG-based Q&A and history."""

from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database.session import get_db
from schemas.schemas import ChatRequest, ChatResponse
from services.chat_service import ChatService

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest, db: AsyncSession = Depends(get_db)):
    """Answer a question using RAG over the specified papers."""
    service = ChatService(db)
    return await service.chat(payload)


@router.get("/history", response_model=List[ChatResponse])
async def get_history(db: AsyncSession = Depends(get_db)):
    """Return the last 100 conversation entries."""
    service = ChatService(db)
    return await service.get_history()
