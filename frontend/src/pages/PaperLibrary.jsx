import { useState } from 'react'
import { usePapers } from '../hooks/usePapers'
import PaperCard from '../components/PaperCard'
import SearchBar from '../components/SearchBar'
import LoadingSpinner from '../components/LoadingSpinner'
import { Link } from 'react-router-dom'

/**
 * Paper Library page – searchable list of all uploaded papers.
 */
export default function PaperLibrary() {
  const { papers, loading, removePaper } = usePapers()
  const [query, setQuery] = useState('')

  const filtered = papers.filter(p =>
    (p.title || p.filename).toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Paper Library</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-0.5 text-sm">
            {papers.length} paper{papers.length !== 1 ? 's' : ''} uploaded
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search papers…"
            className="w-60"
          />
          <Link to="/upload" className="btn-primary">Upload</Link>
        </div>
      </div>

      {loading
        ? <LoadingSpinner className="py-16" />
        : filtered.length === 0
          ? (
            <div className="text-center py-16 text-gray-400">
              {query ? `No papers match "${query}"` : 'No papers uploaded yet.'}
            </div>
          )
          : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(p => (
                <PaperCard key={p.id} paper={p} onDelete={removePaper} />
              ))}
            </div>
          )
      }
    </div>
  )
}
