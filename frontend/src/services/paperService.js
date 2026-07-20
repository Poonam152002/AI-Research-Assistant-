/**
 * Paper service – all REST calls related to research papers.
 */
import api from './apiClient'

/** Upload one or more PDF files. Returns array of paper objects. */
export async function uploadPapers(files) {
  const form = new FormData()
  files.forEach(f => form.append('files', f))
  const res = await api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

/** Fetch all uploaded papers. */
export async function getPapers() {
  const res = await api.get('/papers')
  return res.data
}

/** Fetch metadata for a single paper. */
export async function getPaper(id) {
  const res = await api.get(`/paper/${id}`)
  return res.data
}

/** Delete a paper by ID. */
export async function deletePaper(id) {
  await api.delete(`/paper/${id}`)
}

/** Generate a structured summary for a paper. */
export async function getSummary(paperId) {
  const res = await api.get(`/paper/${paperId}/summary`)
  return res.data
}

/** Extract keywords from a paper. */
export async function getKeywords(paperId) {
  const res = await api.get(`/paper/${paperId}/keywords`)
  return res.data
}

/** Explain paper in simple terms. */
export async function explainPaper(paperId) {
  const res = await api.get(`/paper/${paperId}/explain`)
  return res.data
}

/** Generate citation in APA | IEEE | MLA. */
export async function generateCitation(paperId, style) {
  const res = await api.post(`/paper/${paperId}/citation`, { paper_id: paperId, style })
  return res.data
}

/** Compare multiple papers. */
export async function comparePapers(paperIds) {
  const res = await api.post('/compare', { paper_ids: paperIds })
  return res.data
}

/** Generate literature review. */
export async function getLiteratureReview(paperIds) {
  const res = await api.post('/literature-review', { paper_ids: paperIds })
  return res.data
}

/** Detect research gaps. */
export async function getResearchGaps(paperIds) {
  const res = await api.post('/research-gaps', { paper_ids: paperIds })
  return res.data
}
