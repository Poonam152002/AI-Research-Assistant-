import { useCallback, useEffect, useState } from 'react'
import { getPapers, deletePaper } from '../services/paperService'
import { useToast } from '../context/ToastContext'

/**
 * Hook that manages the paper library state.
 * Exposes papers list, loading flag, error, and mutations.
 */
export function usePapers() {
  const { addToast } = useToast()
  const [papers, setPapers]   = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const fetchPapers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getPapers()
      setPapers(data)
    } catch (err) {
      setError(err.message)
      addToast(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [addToast])

  useEffect(() => { fetchPapers() }, [fetchPapers])

  const removePaper = useCallback(async (id) => {
    try {
      await deletePaper(id)
      setPapers(prev => prev.filter(p => p.id !== id))
      addToast('Paper deleted.', 'success')
    } catch (err) {
      addToast(err.message, 'error')
    }
  }, [addToast])

  return { papers, loading, error, fetchPapers, removePaper }
}
