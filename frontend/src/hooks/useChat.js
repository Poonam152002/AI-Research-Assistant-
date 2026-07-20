import { useCallback, useState } from 'react'
import { sendMessage } from '../services/chatService'
import { useToast } from '../context/ToastContext'

/**
 * Hook that manages a chat conversation.
 * Keeps local messages (question + answer pairs) and handles sending.
 */
export function useChat() {
  const { addToast } = useToast()
  const [messages, setMessages]   = useState([])
  const [loading, setLoading]     = useState(false)
  const [selectedPapers, setSelectedPapers] = useState([])

  const ask = useCallback(async (question) => {
    if (!question.trim()) return
    if (!selectedPapers.length) {
      addToast('Please select at least one paper to chat with.', 'warning')
      return
    }

    const userMsg = { role: 'user', content: question, id: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const data = await sendMessage(question, selectedPapers)
      const botMsg = { role: 'assistant', content: data.answer, id: data.id }
      setMessages(prev => [...prev, botMsg])
    } catch (err) {
      addToast(err.message, 'error')
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: ${err.message}`,
        id: Date.now() + 1,
        isError: true,
      }])
    } finally {
      setLoading(false)
    }
  }, [selectedPapers, addToast])

  const clearMessages = () => setMessages([])

  return { messages, loading, selectedPapers, setSelectedPapers, ask, clearMessages }
}
