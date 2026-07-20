"""
AI features service – delegates to the AI engine for summarisation,
comparison, literature review, citations, keywords, research gaps, and
simple explanations.
"""

import logging
from typing import List

from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from models.models import Paper

logger = logging.getLogger(__name__)


class AIFeaturesService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def _get_paper_text(self, paper_id: str) -> str:
        result = await self.db.execute(select(Paper).where(Paper.id == paper_id))
        paper = result.scalar_one_or_none()
        if not paper:
            raise HTTPException(status_code=404, detail=f"Paper {paper_id} not found.")
        from ai_engine.pdf_parser import extract_text_and_metadata
        meta = extract_text_and_metadata(paper.filepath)
        return meta.get("text", "")

    async def generate_summary(self, paper_id: str) -> str:
        text = await self._get_paper_text(paper_id)
        from ai_engine.gemini_client import GeminiClient
        client = GeminiClient()
        return client.summarise(text)

    async def compare_papers(self, paper_ids: List[str]) -> str:
        texts = {}
        for pid in paper_ids:
            result = await self.db.execute(select(Paper).where(Paper.id == pid))
            paper = result.scalar_one_or_none()
            if not paper:
                raise HTTPException(status_code=404, detail=f"Paper {pid} not found.")
            from ai_engine.pdf_parser import extract_text_and_metadata
            meta = extract_text_and_metadata(paper.filepath)
            texts[paper.title or paper.filename] = meta.get("text", "")
        from ai_engine.gemini_client import GeminiClient
        client = GeminiClient()
        return client.compare(texts)

    async def generate_literature_review(self, paper_ids: List[str]) -> str:
        combined = []
        for pid in paper_ids:
            result = await self.db.execute(select(Paper).where(Paper.id == pid))
            paper = result.scalar_one_or_none()
            if not paper:
                raise HTTPException(status_code=404, detail=f"Paper {pid} not found.")
            from ai_engine.pdf_parser import extract_text_and_metadata
            meta = extract_text_and_metadata(paper.filepath)
            combined.append(f"### {paper.title or paper.filename}\n{meta.get('text', '')}")
        from ai_engine.gemini_client import GeminiClient
        client = GeminiClient()
        return client.literature_review("\n\n".join(combined))

    async def generate_citation(self, paper_id: str, style: str) -> str:
        result = await self.db.execute(select(Paper).where(Paper.id == paper_id))
        paper = result.scalar_one_or_none()
        if not paper:
            raise HTTPException(status_code=404, detail="Paper not found.")
        from ai_engine.gemini_client import GeminiClient
        client = GeminiClient()
        text = await self._get_paper_text(paper_id)
        return client.generate_citation(text, style, paper.title or paper.filename)

    async def extract_keywords(self, paper_id: str) -> List[str]:
        text = await self._get_paper_text(paper_id)
        from ai_engine.gemini_client import GeminiClient
        client = GeminiClient()
        return client.extract_keywords(text)

    async def detect_research_gaps(self, paper_ids: List[str]) -> str:
        combined = []
        for pid in paper_ids:
            text = await self._get_paper_text(pid)
            combined.append(text)
        from ai_engine.gemini_client import GeminiClient
        client = GeminiClient()
        return client.detect_research_gaps("\n\n".join(combined))

    async def explain_simply(self, paper_id: str) -> str:
        text = await self._get_paper_text(paper_id)
        from ai_engine.gemini_client import GeminiClient
        client = GeminiClient()
        return client.explain_simply(text)
