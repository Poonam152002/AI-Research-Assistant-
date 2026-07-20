import { useState } from 'react'
import { usePapers } from '../hooks/usePapers'
import { comparePapers, getLiteratureReview, getResearchGaps } from '../services/paperService'
import { useToast } from '../context/ToastContext'
import LoadingSpinner from '../components/LoadingSpinner'
import PaperCard from '../components/PaperCard'
import { exportAsText } from '../utils/helpers'
import { exportAsPDF } from '../utils/pdfExport'
import { FiDownload } from 'react-icons/fi'

const ACTIONS = [
  { id: 'compare',    label: 'Compare Papers',       minPapers: 2 },
  { id: 'litreview',  label: 'Literature Review',    minPapers: 1 },
  { id: 'gaps',       label: 'Research Gaps',        minPapers: 1 },
]

/**
 * Settings page – also surfaces multi-paper AI features.
 */
export default function Settings() {
  const { addToast } = useToast()
  const { papers, loading: papersLoading } = usePapers()
  const [selected, setSelected] = useState([])
  const [action, setAction]     = useState('compare')
  const [result, setResult]     = useState('')
  const [running, setRunning]   = useState(false)

  const toggle = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id])
  }

  const run = async () => {
    const act = ACTIONS.find(a => a.id === action)
    if (selected.length < act.minPapers) {
      addToast(`Select at least ${act.minPapers} paper(s) for this feature.`, 'warning')
      return
    }
    setRunning(true)
    setResult('')
    try {
      let data
      if (action === 'compare')   data = await comparePapers(selected)
      if (action === 'litreview') data = await getLiteratureReview(selected)
      if (action === 'gaps')      data = await getResearchGaps(selected)

      setResult(
        action === 'compare'   ? data.comparison_table :
        action === 'litreview' ? data.review :
        data.gaps
      )
    } catch (err) {
      addToast(err.message, 'error')
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Multi-Paper AI Tools</h1>

      {/* Action selector */}
      <div className="card space-y-4">
        <h2 className="text-sm font-semibold">Select Feature</h2>
        <div className="flex flex-wrap gap-2">
          {ACTIONS.map(a => (
            <button
              key={a.id}
              onClick={() => { setAction(a.id); setResult('') }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors
                          ${action === a.id
                            ? 'bg-primary-600 text-white border-primary-600'
                            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-primary-300'}`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Paper selector */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">Select Papers</h2>
          {papersLoading
            ? <LoadingSpinner />
            : papers.length === 0
              ? <p className="text-sm text-gray-400">No papers uploaded.</p>
              : papers.map(p => (
                <PaperCard
                  key={p.id}
                  paper={p}
                  selectable
                  selected={selected.includes(p.id)}
                  onSelect={toggle}
                />
              ))
          }
        </div>

        {/* Result */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Result</h2>
            {result && (
              <div className="flex gap-2">
                <button
                  onClick={() => exportAsText(result, `${action}.txt`)}
                  className="btn-secondary px-2 py-1 text-xs"
                >
                  <FiDownload className="w-3 h-3" />
                  .txt
                </button>
                <button
                  onClick={() => {
                    const labels = { compare: 'Paper Comparison', litreview: 'Literature Review', gaps: 'Research Gaps' }
                    exportAsPDF({
                      filename: action,
                      title: labels[action],
                      subtitle: `${selected.length} paper(s) analysed`,
                      sections: [{ heading: labels[action], body: result }],
                    })
                  }}
                  className="btn-primary px-2 py-1 text-xs"
                >
                  <FiDownload className="w-3 h-3" />
                  PDF
                </button>
              </div>
            )}
          </div>
          <button
            onClick={run}
            disabled={running || !selected.length}
            className="btn-primary w-full justify-center"
          >
            {running ? 'Running…' : 'Run Feature'}
          </button>
          <div className="card min-h-[300px]">
            {running
              ? <LoadingSpinner className="py-16" />
              : result
                ? <pre className="whitespace-pre-wrap text-sm leading-relaxed font-sans">{result}</pre>
                : <p className="text-sm text-gray-400 text-center py-16">Results will appear here.</p>
            }
          </div>
        </div>
      </div>
    </div>
  )
}
