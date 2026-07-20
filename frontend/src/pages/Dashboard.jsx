import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiUpload, FiMessageSquare, FiBookOpen, FiFileText } from 'react-icons/fi'
import { usePapers } from '../hooks/usePapers'
import { getHistory } from '../services/chatService'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatDate } from '../utils/helpers'

const QUICK_ACTIONS = [
  { to: '/upload',  label: 'Upload Papers',   icon: FiUpload,        color: 'bg-blue-500' },
  { to: '/chat',    label: 'Chat with Papers', icon: FiMessageSquare, color: 'bg-purple-500' },
  { to: '/library', label: 'Paper Library',   icon: FiBookOpen,      color: 'bg-green-500' },
  { to: '/notes',   label: 'My Notes',        icon: FiFileText,      color: 'bg-orange-500' },
]

/**
 * Dashboard page – overview stats + quick actions + recent activity.
 */
export default function Dashboard() {
  const { papers, loading } = usePapers()
  const [history, setHistory] = useState([])

  useEffect(() => {
    getHistory().then(setHistory).catch(() => {})
  }, [])

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
          Welcome to your AI Research Assistant.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Papers Uploaded', value: loading ? '…' : papers.length },
          { label: 'Conversations',   value: history.length },
          { label: 'AI Features',     value: 10 },
          { label: 'Export Formats',  value: 3  },
        ].map(stat => (
          <div key={stat.label} className="card text-center">
            <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-base font-semibold mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map(({ to, label, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              className="card flex flex-col items-center gap-3 py-6 hover:shadow-md transition-shadow text-center"
            >
              <div className={`${color} p-3 rounded-xl`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent papers */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold">Recent Papers</h2>
          <Link to="/library" className="text-xs text-primary-600 hover:underline">View all</Link>
        </div>
        {loading
          ? <LoadingSpinner className="py-8" />
          : papers.length === 0
            ? <p className="text-sm text-gray-400 text-center py-8">No papers uploaded yet. <Link to="/upload" className="text-primary-600 hover:underline">Upload one now</Link>.</p>
            : (
              <div className="space-y-2">
                {papers.slice(0, 5).map(p => (
                  <Link
                    key={p.id}
                    to={`/paper/${p.id}`}
                    className="flex items-center gap-3 px-4 py-3 card hover:shadow-md transition-shadow"
                  >
                    <FiBookOpen className="w-4 h-4 text-primary-400 shrink-0" />
                    <span className="flex-1 text-sm font-medium truncate">{p.title || p.filename}</span>
                    <span className="text-xs text-gray-400 shrink-0">{formatDate(p.upload_date)}</span>
                  </Link>
                ))}
              </div>
            )
        }
      </div>

      {/* Recent chat history */}
      {history.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold">Recent Activity</h2>
            <Link to="/history" className="text-xs text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {history.slice(0, 3).map(h => (
              <div key={h.id} className="card text-sm">
                <p className="font-medium truncate">Q: {h.question}</p>
                <p className="text-gray-500 dark:text-gray-400 truncate mt-0.5">A: {h.answer}</p>
                <p className="text-xs text-gray-400 mt-1">{formatDate(h.timestamp)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
