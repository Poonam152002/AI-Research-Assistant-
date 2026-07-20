"""
File utility helpers.
"""

import os
import re


def sanitise_filename(name: str) -> str:
    """Remove characters that are unsafe for file system paths."""
    return re.sub(r"[^\w\-.]", "_", name)


def ensure_directory(path: str) -> None:
    """Create directory (and parents) if it does not exist."""
    os.makedirs(path, exist_ok=True)
