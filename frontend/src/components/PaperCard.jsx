import { useNavigate } from 'react-router-dom'
import { FiFileText, FiCalendar, FiTrash2, FiEye } from 'react-icons/fi'
import { formatDate } from '../utils/helpers'

/**
 * Card component representing a single uploaded paper.
 */
export default function PaperCard({ paper, onDelete, selectable, selected, onSelect }) {
  const navigate = useNavigate()

  const handleDelete = (e) => {
    e.stopPropagation()
    onDelete?.(paper.id)
  }

  const handleClick = () => {
    if (selectable) {
      onSelect?.(paper.id)
    } else {
      navigate(`/paper/${paper.id}`)
    }
  }

  return (
    <div
      onClick={handleClick}
      className={`card cursor-pointer transition-all duration-150 group
                  ${selectable
                    ? selected
                      ? 'ring-2 ring-primary-500 border-primary-300'
                      : 'hover:border-primary-200'
                    : 'hover:shadow-md'}`}
    >
      <div className="flex items-start gap-3">
        {/* Check indicator for selectable mode */}
        {selectable && (
          <div className={`mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center shrink-0
                           ${selected ? 'bg-primary-600 border-primary-600' : 'border-gray-300'}`}>
            {selected && <span className="text-white text-xs">✓</span>}
          </div>
        )}

        <FiFileText className="w-8 h-8 text-primary-400 shrink-0 mt-0.5" />

        <div className="min-w-0 flex-1">
          <h3 className="font-medium text-sm leading-snug line-clamp-2">{paper.title || paper.filename}</h3>
          <p className="text-xs text-gray-400 mt-1 font-mono truncate">{paper.filename}</p>

          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <FiCalendar className="w-3 h-3" />
              {formatDate(paper.upload_date)}
            </span>
            {paper.pages && <span>{paper.pages} pages</span>}
          </div>
        </div>

        {!selectable && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={e => { e.stopPropagation(); navigate(`/paper/${paper.id}`) }}
              className="p-1.5 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/30 text-primary-500"
            >
              <FiEye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDelete}
              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-400"
            >
              <FiTrash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
