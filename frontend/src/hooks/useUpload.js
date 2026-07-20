import { useState, useCallback } from 'react'
import { uploadPapers } from '../services/paperService'
import { useToast } from '../context/ToastContext'

/**
 * Hook for managing the PDF upload flow.
 * Supports drag-and-drop and standard file selection.
 */
export function useUpload(onSuccess) {
  const { addToast } = useToast()
  const [files, setFiles]     = useState([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress]   = useState(0)

  const addFiles = useCallback((newFiles) => {
    const pdfs = Array.from(newFiles).filter(f => f.type === 'application/pdf')
    if (pdfs.length !== newFiles.length) {
      addToast('Only PDF files are accepted.', 'warning')
    }
    setFiles(prev => {
      const existingNames = new Set(prev.map(f => f.name))
      return [...prev, ...pdfs.filter(f => !existingNames.has(f.name))]
    })
  }, [addToast])

  const removeFile = useCallback((name) => {
    setFiles(prev => prev.filter(f => f.name !== name))
  }, [])

  const upload = useCallback(async () => {
    if (!files.length) {
      addToast('Please add at least one PDF.', 'warning')
      return
    }
    setUploading(true)
    setProgress(0)
    try {
      const papers = await uploadPapers(files)
      addToast(`${papers.length} paper(s) uploaded successfully!`, 'success')
      setFiles([])
      onSuccess?.(papers)
    } catch (err) {
      addToast(err.message, 'error')
    } finally {
      setUploading(false)
      setProgress(100)
    }
  }, [files, addToast, onSuccess])

  return { files, uploading, progress, addFiles, removeFile, upload }
}
