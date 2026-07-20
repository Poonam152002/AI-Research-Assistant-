import { useEffect, useRef, useState } from 'react'
import { FiSend, FiTrash2 } from 'react-icons/fi'
import ChatBubble from './ChatBubble'
import LoadingSpinner from './LoadingSpinner'

/**
 * Full chat window with message list and input bar.
 */
export default function ChatWindow({ messages, loading, onSend, onClear }) {
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return
    onSend(input.trim())
    setInput('')
  }

  return (
    <div className="flex flex-col h-full">
      {/* Message list */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-16 text-sm">
            <p className="text-4xl mb-3">💬</p>
            <p>Select papers from the sidebar and start asking questions.</p>
          </div>
        )}
        {messages.map(msg => <ChatBubble key={msg.id} message={msg} />)}
        {loading && (
          <div className="flex justify-start mb-4">
            <div className="bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <LoadingSpinner size="sm" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-gray-100 dark:border-gray-700 p-4 flex items-end gap-3"
      >
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) handleSubmit(e) }}
          placeholder="Ask a question about the selected papers…"
          rows={1}
          className="input flex-1 resize-none"
          style={{ minHeight: 40, maxHeight: 120 }}
          disabled={loading}
        />
        <button
          type="button"
          onClick={onClear}
          title="Clear conversation"
          className="btn-secondary px-3 py-2"
          disabled={loading || !messages.length}
        >
          <FiTrash2 className="w-4 h-4" />
        </button>
        <button
          type="submit"
          className="btn-primary px-3 py-2"
          disabled={loading || !input.trim()}
        >
          <FiSend className="w-4 h-4" />
        </button>
      </form>
    </div>
  )
}
