"""
PDF Parser – extracts raw text and basic metadata from a PDF file using
PyMuPDF (fitz).
"""

import logging
import re
from typing import Dict, Any

import fitz  # PyMuPDF

logger = logging.getLogger(__name__)

_MAX_TITLE_CHARS = 150


def extract_text_and_metadata(filepath: str) -> Dict[str, Any]:
    """
    Open a PDF and return a dict with keys:
        - text   (str)  full cleaned text
        - pages  (int)  page count
        - title  (str)  best-guess title (first non-empty line)
    """
    try:
        doc = fitz.open(filepath)
    except Exception as exc:
        logger.error("Failed to open PDF %s: %s", filepath, exc)
        return {"text": "", "pages": 0, "title": ""}

    pages = doc.page_count
    raw_text_parts = []

    for page in doc:
        raw_text_parts.append(page.get_text("text"))

    doc.close()

    full_text = "\n".join(raw_text_parts)
    cleaned = _clean_text(full_text)
    title = _extract_title(cleaned)

    logger.info("Parsed PDF '%s': %d pages, %d chars.", filepath, pages, len(cleaned))
    return {"text": cleaned, "pages": pages, "title": title}


def _clean_text(text: str) -> str:
    """Remove excessive whitespace and non-printable characters."""
    # Remove hyphenated line breaks
    text = re.sub(r"-\n(\w)", r"\1", text)
    # Collapse multiple spaces/tabs
    text = re.sub(r"[ \t]{2,}", " ", text)
    # Collapse 3+ consecutive newlines to 2
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _extract_title(text: str) -> str:
    """Heuristically extract the paper title from the first non-trivial line."""
    for line in text.splitlines():
        stripped = line.strip()
        if len(stripped) > 10:
            return stripped[:_MAX_TITLE_CHARS]
    return ""
