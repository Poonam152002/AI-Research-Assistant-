"""
Gemini Client – wraps google-generativeai to provide structured prompts
for all AI features: summarisation, comparison, literature review,
citations, keywords, research gaps, and simple explanations.
"""

import logging
from typing import Dict, List

import google.generativeai as genai

from config.settings import settings

logger = logging.getLogger(__name__)

_MODEL = "gemini-1.5-flash"
_MAX_CONTEXT_CHARS = 30_000   # keep within token limits


def _truncate(text: str) -> str:
    return text[:_MAX_CONTEXT_CHARS]


class GeminiClient:
    """Thin wrapper around the Gemini generative AI SDK."""

    def __init__(self):
        if not settings.GEMINI_API_KEY:
            raise RuntimeError(
                "GEMINI_API_KEY is not set. Add it to your .env file."
            )
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self._model = genai.GenerativeModel(_MODEL)

    def _generate(self, prompt: str) -> str:
        """Send *prompt* to Gemini and return the text response."""
        try:
            response = self._model.generate_content(prompt)
            return response.text.strip()
        except Exception as exc:
            logger.error("Gemini API error: %s", exc)
            raise RuntimeError(f"Gemini API error: {exc}") from exc

    # ------------------------------------------------------------------
    # Summarisation
    # ------------------------------------------------------------------
    def summarise(self, text: str) -> str:
        prompt = f"""You are an expert academic researcher. Read the following research paper and produce a comprehensive, structured summary with the sections below. Use Markdown formatting.

**Sections required:**
1. Overview
2. Objectives
3. Methodology
4. Results
5. Conclusion
6. Future Work

---
{_truncate(text)}
---

Generate the summary now:"""
        return self._generate(prompt)

    # ------------------------------------------------------------------
    # RAG answer
    # ------------------------------------------------------------------
    def rag_answer(self, question: str, context_chunks: List[str]) -> str:
        context = "\n\n".join(context_chunks)
        prompt = f"""You are a helpful AI research assistant. Using ONLY the context below, answer the question precisely and concisely. If the answer is not in the context, say so.

**Context:**
{context}

**Question:** {question}

**Answer:**"""
        return self._generate(prompt)

    # ------------------------------------------------------------------
    # Paper comparison
    # ------------------------------------------------------------------
    def compare(self, papers: Dict[str, str]) -> str:
        papers_block = "\n\n".join(
            f"### Paper: {title}\n{_truncate(text)}"
            for title, text in papers.items()
        )
        prompt = f"""You are an academic expert. Compare the following research papers and present the comparison as a well-formatted Markdown table with the columns:

| Aspect | {' | '.join(papers.keys())} |
|---|{'---|' * len(papers)}

Include these rows: Methodology, Dataset, Accuracy/Results, Advantages, Limitations, Future Work.

{papers_block}

Generate the comparison table now:"""
        return self._generate(prompt)

    # ------------------------------------------------------------------
    # Literature review
    # ------------------------------------------------------------------
    def literature_review(self, combined_text: str) -> str:
        prompt = f"""You are a senior academic researcher. Based on the research papers below, write a comprehensive literature review with the following sections (use Markdown headings):

1. Introduction
2. Related Work
3. Research Trends
4. Challenges
5. Research Gaps
6. Conclusion

---
{_truncate(combined_text)}
---

Write the literature review:"""
        return self._generate(prompt)

    # ------------------------------------------------------------------
    # Citation generation
    # ------------------------------------------------------------------
    def generate_citation(self, text: str, style: str, title: str) -> str:
        prompt = f"""Based on the following research paper text, generate a properly formatted {style} citation. If specific metadata (author, year, journal) is not present in the text, make reasonable inferences. The paper title is: "{title}"

Paper excerpt:
{_truncate(text[:3000])}

Generate the {style} citation:"""
        return self._generate(prompt)

    # ------------------------------------------------------------------
    # Keyword extraction
    # ------------------------------------------------------------------
    def extract_keywords(self, text: str) -> List[str]:
        prompt = f"""Extract the 10–15 most important keywords and technical terms from the following research paper. Return ONLY a comma-separated list of keywords, nothing else.

{_truncate(text[:5000])}

Keywords:"""
        result = self._generate(prompt)
        return [kw.strip() for kw in result.split(",") if kw.strip()]

    # ------------------------------------------------------------------
    # Research gap detection
    # ------------------------------------------------------------------
    def detect_research_gaps(self, combined_text: str) -> str:
        prompt = f"""You are an expert academic analyst. Analyse the following research paper(s) and identify clear research gaps, open problems, and areas requiring further investigation. Present findings in clear, numbered Markdown bullet points.

{_truncate(combined_text)}

Research Gaps:"""
        return self._generate(prompt)

    # ------------------------------------------------------------------
    # Simple explanation
    # ------------------------------------------------------------------
    def explain_simply(self, text: str) -> str:
        prompt = f"""Explain the following research paper in simple, beginner-friendly language that a high school student could understand. Avoid jargon. Use short paragraphs and plain English.

{_truncate(text[:5000])}

Simple explanation:"""
        return self._generate(prompt)
