/**
 * Individual chat bubble component.
 * Renders user and assistant messages with distinct styles.
 */
export default function ChatBubble({ message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold shrink-0 mr-2 mt-1">
          AI
        </div>
      )}

      <div
        className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
                    ${isUser
                      ? 'bg-primary-600 text-white rounded-tr-sm'
                      : message.isError
                        ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-tl-sm'
                        : 'bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 rounded-tl-sm shadow-sm'}`}
      >
        {message.content}
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 text-xs font-bold shrink-0 ml-2 mt-1">
          You
        </div>
      )}
    </div>
  )
}
