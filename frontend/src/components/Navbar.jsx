import { useTheme } from '../context/ThemeContext'
import DarkModeToggle from './DarkModeToggle'

/**
 * Top navigation bar with dark-mode toggle.
 */
export default function Navbar() {
  const { dark } = useTheme()

  return (
    <header className="h-14 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700
                       flex items-center justify-between px-6 shrink-0">
      <h1 className="text-lg font-semibold text-primary-600 dark:text-primary-400 tracking-tight">
        AI Research Assistant
      </h1>

      <DarkModeToggle />
    </header>
  )
}
