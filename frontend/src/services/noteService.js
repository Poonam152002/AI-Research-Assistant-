/**
 * Notes service – CRUD operations for user notes.
 */
import api from './apiClient'

/** Create a new note, optionally linked to a paper. */
export async function createNote(content, paperId = null) {
  const res = await api.post('/notes', { content, paper_id: paperId })
  return res.data
}

/** Fetch notes, optionally filtered by paperId. */
export async function getNotes(paperId = null) {
  const params = paperId ? { paper_id: paperId } : {}
  const res = await api.get('/notes', { params })
  return res.data
}

/** Delete a note by ID. */
export async function deleteNote(id) {
  await api.delete(`/notes/${id}`)
}
