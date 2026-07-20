"""
Notes service – CRUD for user notes.
"""

import logging
import uuid
from datetime import datetime
from typing import List, Optional

from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from models.models import Note
from schemas.schemas import NoteCreate, NoteResponse

logger = logging.getLogger(__name__)


class NoteService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_note(self, payload: NoteCreate) -> NoteResponse:
        note = Note(
            id=str(uuid.uuid4()),
            paper_id=payload.paper_id,
            content=payload.content,
            created_at=datetime.utcnow(),
        )
        self.db.add(note)
        await self.db.flush()
        logger.info("Created note %s.", note.id)
        return NoteResponse.model_validate(note)

    async def get_notes(self, paper_id: Optional[str] = None) -> List[NoteResponse]:
        query = select(Note).order_by(Note.created_at.desc())
        if paper_id:
            query = query.where(Note.paper_id == paper_id)
        result = await self.db.execute(query)
        return [NoteResponse.model_validate(n) for n in result.scalars().all()]

    async def delete_note(self, note_id: str) -> None:
        result = await self.db.execute(select(Note).where(Note.id == note_id))
        note = result.scalar_one_or_none()
        if not note:
            raise HTTPException(status_code=404, detail="Note not found.")
        await self.db.delete(note)
        logger.info("Deleted note %s.", note_id)
