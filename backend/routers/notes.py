"""Notes router – CRUD for user notes."""

from typing import List, Optional

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from database.session import get_db
from schemas.schemas import NoteCreate, NoteResponse
from services.note_service import NoteService

router = APIRouter()


@router.post("/notes", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
async def create_note(payload: NoteCreate, db: AsyncSession = Depends(get_db)):
    """Create a new note, optionally linked to a paper."""
    service = NoteService(db)
    return await service.create_note(payload)


@router.get("/notes", response_model=List[NoteResponse])
async def get_notes(paper_id: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    """Return all notes; filter by paper_id query param if provided."""
    service = NoteService(db)
    return await service.get_notes(paper_id)


@router.delete("/notes/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_note(note_id: str, db: AsyncSession = Depends(get_db)):
    """Delete a note by ID."""
    service = NoteService(db)
    await service.delete_note(note_id)
