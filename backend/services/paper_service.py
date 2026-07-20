"""
Paper service – handles file persistence and DB CRUD for research papers.
"""

import os
import logging
import uuid
from typing import List, Optional

from fastapi import UploadFile, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from config.settings import settings
from models.models import Paper
from schemas.schemas import PaperCreate

logger = logging.getLogger(__name__)


class PaperService:
    """Manages paper uploads, retrieval, and deletion."""

    def __init__(self, db: AsyncSession):
        self.db = db
        os.makedirs(settings.UPLOAD_FOLDER, exist_ok=True)

    async def upload_paper(self, file: UploadFile) -> Paper:
        """Save uploaded PDF to disk and persist metadata in DB."""
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only PDF files are supported.",
            )

        paper_id = str(uuid.uuid4())
        safe_filename = f"{paper_id}_{file.filename}"
        filepath = os.path.join(settings.UPLOAD_FOLDER, safe_filename)

        # Write file to disk
        content = await file.read()
        with open(filepath, "wb") as f:
            f.write(content)

        logger.info("Saved PDF: %s", filepath)

        # Extract basic metadata via AI engine
        from ai_engine.pdf_parser import extract_text_and_metadata
        metadata = extract_text_and_metadata(filepath)

        paper = Paper(
            id=paper_id,
            filename=file.filename,
            title=metadata.get("title") or file.filename.replace(".pdf", ""),
            pages=metadata.get("pages"),
            filepath=filepath,
        )
        self.db.add(paper)
        await self.db.flush()

        # Index the paper in ChromaDB asynchronously
        from ai_engine.vector_store import VectorStore
        vs = VectorStore()
        vs.index_paper(paper_id, metadata.get("text", ""))

        logger.info("Indexed paper %s in ChromaDB.", paper_id)
        return paper

    async def get_all_papers(self) -> List[Paper]:
        result = await self.db.execute(select(Paper).order_by(Paper.upload_date.desc()))
        return result.scalars().all()

    async def get_paper_by_id(self, paper_id: str) -> Paper:
        result = await self.db.execute(select(Paper).where(Paper.id == paper_id))
        paper = result.scalar_one_or_none()
        if not paper:
            raise HTTPException(status_code=404, detail="Paper not found.")
        return paper

    async def delete_paper(self, paper_id: str) -> None:
        paper = await self.get_paper_by_id(paper_id)

        # Remove file from disk
        if os.path.exists(paper.filepath):
            os.remove(paper.filepath)

        # Remove from ChromaDB
        from ai_engine.vector_store import VectorStore
        vs = VectorStore()
        vs.delete_paper(paper_id)

        await self.db.delete(paper)
        logger.info("Deleted paper %s.", paper_id)
