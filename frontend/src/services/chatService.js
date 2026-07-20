/**
 * Chat service – send questions and retrieve history.
 */
import api from './apiClient'

/** Ask a question over selected papers using RAG. */
export async function sendMessage(question, paperIds) {
  const res = await api.post('/chat', { question, paper_ids: paperIds })
  return res.data
}

/** Fetch conversation history. */
export async function getHistory() {
  const res = await api.get('/history')
  return res.data
}
