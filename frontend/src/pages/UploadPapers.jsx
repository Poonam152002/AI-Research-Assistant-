import { useNavigate } from 'react-router-dom'
import UploadCard from '../components/UploadCard'
import { useUpload } from '../hooks/useUpload'

/**
 * Upload Papers page – drag & drop / multi-file PDF upload.
 */
export default function UploadPapers() {
  const navigate = useNavigate()

  const { files, uploading, addFiles, removeFile, upload } = useUpload(() => {
    navigate('/library')
  })

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Upload Papers</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
          Upload one or more research papers (PDF) to analyse with AI.
        </p>
      </div>

      <div className="card">
        <UploadCard
          files={files}
          onAddFiles={addFiles}
          onRemoveFile={removeFile}
          onUpload={upload}
          uploading={uploading}
        />
      </div>

      <div className="card bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800 text-sm text-blue-700 dark:text-blue-300 space-y-1">
        <p className="font-semibold">What happens after upload?</p>
        <ul className="list-disc list-inside space-y-0.5 text-xs">
          <li>Text is extracted from each PDF automatically.</li>
          <li>Embeddings are generated and stored in ChromaDB.</li>
          <li>You can then chat, summarise, compare, and more.</li>
        </ul>
      </div>
    </div>
  )
}
