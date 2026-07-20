import { FiMoon, FiSun } from 'react-icons/fi'
import { useTheme } from '../context/ThemeContext'

/**
 * Standalone dark-mode toggle button.
 * Can be placed in any layout — currently used in Navbar.
 */
export default function DarkModeToggle({ className = '' }) {
  const { dark, toggle } = useTheme()

  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${className}`}
    >
      {dark
        ? <FiSun  className="w-5 h-5 text-yellow-400" />
        : <FiMoon className="w-5 h-5 text-gray-600" />}
    </button>
  )
}
