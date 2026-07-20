"""
SQLAlchemy ORM models for Paper, Note, and ChatHistory.
"""

from datetime import datetime
import uuid

from sqlalchemy import Column, String, Integer, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship

from database.session import Base


def _new_uuid() -> str:
    return str(uuid.uuid4())


class Paper(Base):
    __tablename__ = "papers"

    id = Column(String, primary_key=True, default=_new_uuid)
    filename = Column(String, nullable=False)
    title = Column(String, nullable=True)
    pages = Column(Integer, nullable=True)
    upload_date = Column(DateTime, default=datetime.utcnow)
    filepath = Column(String, nullable=False)

    notes = relationship("Note", back_populates="paper", cascade="all, delete-orphan")


class Note(Base):
    __tablename__ = "notes"

    id = Column(String, primary_key=True, default=_new_uuid)
    paper_id = Column(String, ForeignKey("papers.id", ondelete="SET NULL"), nullable=True)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    paper = relationship("Paper", back_populates="notes")


class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(String, primary_key=True, default=_new_uuid)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    paper_ids = Column(Text, nullable=True)   # JSON-encoded list of paper IDs
    timestamp = Column(DateTime, default=datetime.utcnow)
