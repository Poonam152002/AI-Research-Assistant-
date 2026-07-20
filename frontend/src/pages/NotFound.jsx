import { Link } from 'react-router-dom'
import { FiHome } from 'react-icons/fi'

/**
 * 404 Not Found page.
 */
export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <p className="text-8xl font-bold text-primary-100 dark:text-primary-900 select-none">404</p>
      <h1 className="text-2xl font-bold -mt-4">Page Not Found</h1>
      <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        <FiHome className="w-4 h-4" />
        Back to Dashboard
      </Link>
    </div>
  )
}
