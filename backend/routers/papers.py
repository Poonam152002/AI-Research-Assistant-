"""
Papers router – upload, list, retrieve, delete, and AI features per paper.
"""

from typing import List

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from database.session import get_db
from schemas.schemas import (
    PaperResponse,
    SummaryResponse,
    CitationRequest,
    CitationResponse,
    KeywordsResponse,
    CompareRequest,
    CompareResponse,
    LiteratureReviewRequest,
    LiteratureReviewResponse,
    ResearchGapsRequest,
    ResearchGapsResponse,
    ExplainResponse,
)
from services.paper_service import PaperService
from services.ai_features_service import AIFeaturesService

router = APIRouter()


# ---------------------------------------------------------------------------
# Paper CRUD
# ---------------------------------------------------------------------------
@router.post("/upload", response_model=List[PaperResponse], status_code=status.HTTP_201_CREATED)
async def upload_papers(
    files: List[UploadFile] = File(...),
    db: AsyncSession = Depends(get_db),
):
    """Upload one or more PDF research papers."""
    service = PaperService(db)
    results = []
    for file in files:
        paper = await service.upload_paper(file)
        results.append(PaperResponse.model_validate(paper))
    return results


@router.get("/papers", response_model=List[PaperResponse])
async def list_papers(db: AsyncSession = Depends(get_db)):
    """Return all uploaded papers ordered by upload date (newest first)."""
    service = PaperService(db)
    papers = await service.get_all_papers()
    return [PaperResponse.model_validate(p) for p in papers]


@router.get("/paper/{paper_id}", response_model=PaperResponse)
async def get_paper(paper_id: str, db: AsyncSession = Depends(get_db)):
    """Return metadata for a single paper."""
    service = PaperService(db)
    paper = await service.get_paper_by_id(paper_id)
    return PaperResponse.model_validate(paper)


@router.delete("/paper/{paper_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_paper(paper_id: str, db: AsyncSession = Depends(get_db)):
    """Delete a paper and its associated index entries."""
    service = PaperService(db)
    await service.delete_paper(paper_id)


# ---------------------------------------------------------------------------
# AI features
# ---------------------------------------------------------------------------
@router.get("/paper/{paper_id}/summary", response_model=SummaryResponse)
async def summarise_paper(paper_id: str, db: AsyncSession = Depends(get_db)):
    """Generate a structured summary of the paper."""
    ai = AIFeaturesService(db)
    summary = await ai.generate_summary(paper_id)
    return SummaryResponse(paper_id=paper_id, summary=summary)


@router.get("/paper/{paper_id}/keywords", response_model=KeywordsResponse)
async def extract_keywords(paper_id: str, db: AsyncSession = Depends(get_db)):
    """Extract key topics and keywords from the paper."""
    ai = AIFeaturesService(db)
    keywords = await ai.extract_keywords(paper_id)
    return KeywordsResponse(paper_id=paper_id, keywords=keywords)


@router.get("/paper/{paper_id}/explain", response_model=ExplainResponse)
async def explain_simply(paper_id: str, db: AsyncSession = Depends(get_db)):
    """Explain the paper in beginner-friendly language."""
    ai = AIFeaturesService(db)
    explanation = await ai.explain_simply(paper_id)
    return ExplainResponse(paper_id=paper_id, explanation=explanation)


@router.post("/paper/{paper_id}/citation", response_model=CitationResponse)
async def generate_citation(
    paper_id: str,
    payload: CitationRequest,
    db: AsyncSession = Depends(get_db),
):
    """Generate a citation in APA, IEEE, or MLA format."""
    ai = AIFeaturesService(db)
    citation = await ai.generate_citation(paper_id, payload.style)
    return CitationResponse(paper_id=paper_id, style=payload.style, citation=citation)


@router.post("/compare", response_model=CompareResponse)
async def compare_papers(payload: CompareRequest, db: AsyncSession = Depends(get_db)):
    """Compare two or more papers in a structured table."""
    ai = AIFeaturesService(db)
    table = await ai.compare_papers(payload.paper_ids)
    return CompareResponse(comparison_table=table)


@router.post("/literature-review", response_model=LiteratureReviewResponse)
async def literature_review(
    payload: LiteratureReviewRequest, db: AsyncSession = Depends(get_db)
):
    """Generate a literature review covering all provided papers."""
    ai = AIFeaturesService(db)
    review = await ai.generate_literature_review(payload.paper_ids)
    return LiteratureReviewResponse(review=review)


@router.post("/research-gaps", response_model=ResearchGapsResponse)
async def research_gaps(
    payload: ResearchGapsRequest, db: AsyncSession = Depends(get_db)
):
    """Identify research gaps across the provided papers."""
    ai = AIFeaturesService(db)
    gaps = await ai.detect_research_gaps(payload.paper_ids)
    return ResearchGapsResponse(gaps=gaps)
