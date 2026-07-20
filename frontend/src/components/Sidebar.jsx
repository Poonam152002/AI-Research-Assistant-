import { NavLink } from 'react-router-dom'
import {
  FiHome, FiUpload, FiMessageSquare, FiBookOpen,
  FiFileText, FiClock, FiSettings,
} from 'react-icons/fi'

const NAV_ITEMS = [
  { to: '/',         label: 'Dashboard',    icon: FiHome },
  { to: '/upload',   label: 'Upload',       icon: FiUpload },
  { to: '/chat',     label: 'Chat',         icon: FiMessageSquare },
  { to: '/library',  label: 'Library',      icon: FiBookOpen },
  { to: '/notes',    label: 'Notes',        icon: FiFileText },
  { to: '/history',  label: 'History',      icon: FiClock },
  { to: '/settings', label: 'Settings',     icon: FiSettings },
]

/**
 * Left sidebar navigation.
 */
export default function Sidebar() {
  return (
    <aside className="w-56 shrink-0 bg-white dark:bg-gray-800 border-r border-gray-200
                       dark:border-gray-700 flex flex-col py-4 overflow-y-auto">
      {/* Logo mark */}
      <div className="px-5 mb-6">
        <span className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 font-bold text-sm uppercase tracking-widest">
          <FiBookOpen className="w-5 h-5" />
          ResearchAI
        </span>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
               ${isActive
                 ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                 : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 pt-4 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-400">
        v1.0.0
      </div>
    </aside>
  )
}
