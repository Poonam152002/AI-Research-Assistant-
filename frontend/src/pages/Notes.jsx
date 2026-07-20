import { useEffect, useState } from 'react'
import { FiTrash2, FiSave, FiDownload } from 'react-icons/fi'
import { getNotes, createNote, deleteNote } from '../services/noteService'
import { useToast } from '../context/ToastContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatDate } from '../utils/helpers'
import { exportAsPDF } from '../utils/pdfExport'

/**
 * Notes page – create, read, and delete personal notes.
 */
export default function Notes() {
  const { addToast } = useToast()
  const [notes, setNotes]     = useState([])
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState('')
  const [saving, setSaving]   = useState(false)

  const fetchNotes = async () => {
    setLoading(true)
    try {
      setNotes(await getNotes())
    } catch (err) {
      addToast(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchNotes() }, [])  // eslint-disable-line

  const handleSave = async () => {
    if (!content.trim()) return
    setSaving(true)
    try {
      const note = await createNote(content.trim())
      setNotes(prev => [note, ...prev])
      setContent('')
      addToast('Note saved!', 'success')
    } catch (err) {
      addToast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteNote(id)
      setNotes(prev => prev.filter(n => n.id !== id))
      addToast('Note deleted.', 'success')
    } catch (err) {
      addToast(err.message, 'error')
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notes</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-0.5 text-sm">Save personal research notes.</p>
        </div>
        {notes.length > 0 && (
          <button
            onClick={() => exportAsPDF({
              filename: 'my-notes',
              title: 'Research Notes',
              subtitle: `${notes.length} note(s)`,
              sections: notes.map((n, i) => ({
                heading: `Note ${i + 1}  ·  ${formatDate(n.created_at)}`,
                body: n.content,
              })),
            })}
            className="btn-primary"
          >
            <FiDownload className="w-4 h-4" />
            Export PDF
          </button>
        )}
      </div>

      {/* New note editor */}
      <div className="card space-y-3">
        <h2 className="text-sm font-semibold">New Note</h2>
        <textarea
          rows={4}
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Write your note here…"
          className="input resize-none"
        />
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving || !content.trim()}
            className="btn-primary"
          >
            <FiSave className="w-4 h-4" />
            {saving ? 'Saving…' : 'Save Note'}
          </button>
        </div>
      </div>

      {/* Notes list */}
      {loading
        ? <LoadingSpinner className="py-10" />
        : notes.length === 0
          ? <p className="text-center text-gray-400 py-10 text-sm">No notes yet. Write one above!</p>
          : (
            <div className="space-y-3">
              {notes.map(n => (
                <div key={n.id} className="card group">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm whitespace-pre-wrap flex-1">{n.content}</p>
                    <button
                      onClick={() => handleDelete(n.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:text-red-500"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">{formatDate(n.created_at)}</p>
                </div>
              ))}
            </div>
          )
      }
    </div>
  )
}
