import { usePapers } from '../hooks/usePapers'
import { useChat } from '../hooks/useChat'
import ChatWindow from '../components/ChatWindow'
import PaperCard from '../components/PaperCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { Link } from 'react-router-dom'

/**
 * Chat page – multi-paper RAG-based conversation.
 */
export default function Chat() {
  const { papers, loading: papersLoading } = usePapers()
  const { messages, loading, selectedPapers, setSelectedPapers, ask, clearMessages } = useChat()

  const togglePaper = (id) => {
    setSelectedPapers(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  return (
    <div className="h-full flex gap-4 max-h-[calc(100vh-7rem)]">
      {/* Sidebar: paper selector */}
      <aside className="w-64 shrink-0 flex flex-col gap-3 overflow-y-auto">
        <div>
          <h2 className="text-sm font-semibold mb-1">Select Papers</h2>
          <p className="text-xs text-gray-400">Choose which papers to query.</p>
        </div>

        {papersLoading
          ? <LoadingSpinner className="py-8" />
          : papers.length === 0
            ? (
              <div className="text-xs text-gray-400 text-center py-8">
                No papers uploaded.{' '}
                <Link to="/upload" className="text-primary-600 hover:underline">Upload now</Link>
              </div>
            )
            : papers.map(p => (
              <PaperCard
                key={p.id}
                paper={p}
                selectable
                selected={selectedPapers.includes(p.id)}
                onSelect={togglePaper}
              />
            ))
        }
      </aside>

      {/* Chat window */}
      <div className="flex-1 card p-0 overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold">Chat</h1>
            <p className="text-xs text-gray-400">
              {selectedPapers.length
                ? `${selectedPapers.length} paper(s) selected`
                : 'Select papers on the left'}
            </p>
          </div>
        </div>

        <ChatWindow
          messages={messages}
          loading={loading}
          onSend={ask}
          onClear={clearMessages}
        />
      </div>
    </div>
  )
}
