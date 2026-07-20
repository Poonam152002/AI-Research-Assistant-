"""
Text chunker – splits long document text into overlapping chunks suitable
for embedding and retrieval.
"""

from typing import List

_DEFAULT_CHUNK_SIZE = 800    # characters
_DEFAULT_OVERLAP = 100       # characters


def chunk_text(
    text: str,
    chunk_size: int = _DEFAULT_CHUNK_SIZE,
    overlap: int = _DEFAULT_OVERLAP,
) -> List[str]:
    """
    Split *text* into overlapping chunks of *chunk_size* characters with
    *overlap* characters between consecutive chunks.

    Returns a list of non-empty string chunks.
    """
    if not text:
        return []

    chunks: List[str] = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start += chunk_size - overlap

    return chunks
