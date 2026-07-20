"""
Pydantic schemas for request / response validation.
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Paper schemas
# ---------------------------------------------------------------------------
class PaperBase(BaseModel):
    filename: str
    title: Optional[str] = None
    pages: Optional[int] = None


class PaperCreate(PaperBase):
    filepath: str


class PaperResponse(PaperBase):
    id: str
    upload_date: datetime
    filepath: str

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Note schemas
# ---------------------------------------------------------------------------
class NoteCreate(BaseModel):
    paper_id: Optional[str] = None
    content: str = Field(..., min_length=1, max_length=10_000)


class NoteResponse(BaseModel):
    id: str
    paper_id: Optional[str] = None
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Chat schemas
# ---------------------------------------------------------------------------
class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    paper_ids: List[str] = Field(default_factory=list)


class ChatResponse(BaseModel):
    id: str
    question: str
    answer: str
    timestamp: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# AI feature schemas
# ---------------------------------------------------------------------------
class SummaryRequest(BaseModel):
    paper_id: str


class SummaryResponse(BaseModel):
    paper_id: str
    summary: str


class CompareRequest(BaseModel):
    paper_ids: List[str] = Field(..., min_length=2, max_length=10)


class CompareResponse(BaseModel):
    comparison_table: str


class LiteratureReviewRequest(BaseModel):
    paper_ids: List[str] = Field(..., min_length=1)


class LiteratureReviewResponse(BaseModel):
    review: str


class CitationRequest(BaseModel):
    paper_id: str
    style: str = Field(default="APA", pattern="^(APA|IEEE|MLA)$")


class CitationResponse(BaseModel):
    paper_id: str
    style: str
    citation: str


class KeywordsRequest(BaseModel):
    paper_id: str


class KeywordsResponse(BaseModel):
    paper_id: str
    keywords: List[str]


class ResearchGapsRequest(BaseModel):
    paper_ids: List[str] = Field(..., min_length=1)


class ResearchGapsResponse(BaseModel):
    gaps: str


class ExplainRequest(BaseModel):
    paper_id: str


class ExplainResponse(BaseModel):
    paper_id: str
    explanation: str
