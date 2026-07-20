import { useEffect, useState } from 'react'
import { getHistory } from '../services/chatService'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatDate, exportAsText } from '../utils/helpers'
import { exportAsPDF } from '../utils/pdfExport'
import { FiDownload, FiMessageSquare } from 'react-icons/fi'

/**
 * History page – view all past chat conversations.
 */
export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    getHistory()
      .then(setHistory)
      .finally(() => setLoading(false))
  }, [])

  const handleExportText = () => {
    const text = history
      .map(h => `[${formatDate(h.timestamp)}]\nQ: ${h.question}\nA: ${h.answer}`)
      .join('\n\n---\n\n')
    exportAsText(text, 'chat-history.txt')
  }

  const handleExportPDF = () => {
    exportAsPDF({
      filename: 'chat-history',
      title: 'Chat History',
      subtitle: `${history.length} conversation(s)`,
      sections: history.map((h, i) => ({
        heading: `Q${i + 1}: ${h.question.slice(0, 80)}${h.question.length > 80 ? '\u2026' : ''}`,
        body: `Answer:\n${h.answer}\n\nDate: ${formatDate(h.timestamp)}`,
      })),
    })
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Chat History</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-0.5 text-sm">{history.length} conversations</p>
        </div>
        {history.length > 0 && (
          <div className="flex gap-2">
            <button onClick={handleExportText} className="btn-secondary">
              <FiDownload className="w-4 h-4" />
              .txt
            </button>
            <button onClick={handleExportPDF} className="btn-primary">
              <FiDownload className="w-4 h-4" />
              PDF
            </button>
          </div>
        )}
      </div>

      {loading
        ? <LoadingSpinner className="py-16" />
        : history.length === 0
          ? (
            <div className="text-center py-16 text-gray-400">
              <FiMessageSquare className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">No conversations yet. Start chatting!</p>
            </div>
          )
          : (
            <div className="space-y-4">
              {history.map(h => (
                <div key={h.id} className="card space-y-2">
                  <div className="text-sm">
                    <span className="font-semibold text-primary-600 dark:text-primary-400">Q: </span>
                    {h.question}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-semibold">A: </span>
                    {h.answer}
                  </div>
                  <p className="text-xs text-gray-400">{formatDate(h.timestamp)}</p>
                </div>
              ))}
            </div>
          )
      }
    </div>
  )
}
