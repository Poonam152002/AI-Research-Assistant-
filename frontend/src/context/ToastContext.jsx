import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}

function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null

  const colours = {
    info:    'bg-blue-500',
    success: 'bg-green-500',
    error:   'bg-red-500',
    warning: 'bg-yellow-500',
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`${colours[t.type] ?? colours.info} text-white px-4 py-3 rounded-lg shadow-lg
                      flex items-center gap-3 min-w-[260px] max-w-xs text-sm animate-fade-in`}
        >
          <span className="flex-1">{t.message}</span>
          <button onClick={() => onRemove(t.id)} className="text-white/70 hover:text-white text-lg leading-none">
            ×
          </button>
        </div>
      ))}
    </div>
  )
}

export const useToast = () => useContext(ToastContext)
