import { useCallback } from 'react'
import { FiUploadCloud, FiX, FiFile } from 'react-icons/fi'
import { formatBytes } from '../utils/helpers'

/**
 * Drag-and-drop + click-to-upload card for PDF files.
 */
export default function UploadCard({ files, onAddFiles, onRemoveFile, onUpload, uploading }) {
  const handleDragOver = (e) => e.preventDefault()

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    onAddFiles(e.dataTransfer.files)
  }, [onAddFiles])

  const handleChange = (e) => {
    onAddFiles(e.target.files)
    e.target.value = ''  // reset input so same file can be re-selected
  }

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <label
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="block border-2 border-dashed border-gray-200 dark:border-gray-600 rounded-2xl
                   p-10 text-center cursor-pointer hover:border-primary-400 transition-colors
                   bg-gray-50 dark:bg-gray-800/50"
      >
        <input
          type="file"
          accept=".pdf"
          multiple
          onChange={handleChange}
          className="sr-only"
        />
        <FiUploadCloud className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-500 mb-3" />
        <p className="text-sm font-medium">Drag & drop PDFs here, or <span className="text-primary-600">browse</span></p>
        <p className="text-xs text-gray-400 mt-1">Only PDF files are supported. Multiple files allowed.</p>
      </label>

      {/* File list */}
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map(f => (
            <li
              key={f.name}
              className="flex items-center gap-3 px-4 py-2.5 bg-white dark:bg-gray-800
                         border border-gray-100 dark:border-gray-700 rounded-xl"
            >
              <FiFile className="w-4 h-4 text-primary-500 shrink-0" />
              <span className="flex-1 text-sm truncate">{f.name}</span>
              <span className="text-xs text-gray-400 shrink-0">{formatBytes(f.size)}</span>
              <button
                onClick={() => onRemoveFile(f.name)}
                className="p-1 hover:text-red-500 transition-colors"
              >
                <FiX className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Upload button */}
      <button
        onClick={onUpload}
        disabled={uploading || !files.length}
        className="btn-primary w-full justify-center py-2.5"
      >
        {uploading ? 'Uploading…' : `Upload ${files.length || ''} PDF${files.length !== 1 ? 's' : ''}`}
      </button>
    </div>
  )
}
