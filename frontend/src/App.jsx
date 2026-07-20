import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import UploadPapers from './pages/UploadPapers'
import Chat from './pages/Chat'
import PaperLibrary from './pages/PaperLibrary'
import PaperDetails from './pages/PaperDetails'
import Notes from './pages/Notes'
import History from './pages/History'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="upload" element={<UploadPapers />} />
        <Route path="chat" element={<Chat />} />
        <Route path="library" element={<PaperLibrary />} />
        <Route path="paper/:id" element={<PaperDetails />} />
        <Route path="notes" element={<Notes />} />
        <Route path="history" element={<History />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
