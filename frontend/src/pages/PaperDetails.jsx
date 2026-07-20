import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  FiArrowLeft, FiDownload, FiZap, FiKey, FiHelpCircle,
  FiBookmark, FiList,
} from 'react-icons/fi'
import { getPaper, getSummary, getKeywords, explainPaper, generateCitation } from '../services/paperService'
import { useToast } from '../context/ToastContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { exportAsText, formatDate } from '../utils/helpers'
import { exportAsPDF } from '../utils/pdfExport'

const TABS = [
  { id: 'summary',   label: 'Summary',     icon: FiList },
  { id: 'keywords',  label: 'Keywords',    icon: FiKey },
  { id: 'explain',   label: 'Explain',     icon: FiHelpCircle },
  { id: 'citation',  label: 'Citation',    icon: FiBookmark },
]

/**
 * Paper Details page – per-paper AI features.
 */
export default function PaperDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToast } = useToast()

  const [paper, setPaper]   = useState(null)
  const [tab, setTab]       = useState('summary')
  const [result, setResult] = useState('')
  const [keywords, setKeywords] = useState([])
  const [loading, setLoading]   = useState(false)
  const [citStyle, setCitStyle] = useState('APA')

  // Fetch paper metadata
  useEffect(() => {
    getPaper(id)
      .then(setPaper)
      .catch(err => { addToast(err.message, 'error'); navigate('/library') })
  }, [id])  // eslint-disable-line

  const runFeature = async (featureTab) => {
    setTab(featureTab)
    setResult('')
    setKeywords([])
    setLoading(true)
    try {
      if (featureTab === 'summary') {
        const d = await getSummary(id)
        setResult(d.summary)
      } else if (featureTab === 'keywords') {
        const d = await getKeywords(id)
        setKeywords(d.keywords)
      } else if (featureTab === 'explain') {
        const d = await explainPaper(id)
        setResult(d.explanation)
      } else if (featureTab === 'citation') {
        const d = await generateCitation(id, citStyle)
        setResult(d.citation)
      }
    } catch (err) {
      addToast(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  if (!paper) return <LoadingSpinner className="py-20" />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back + header */}
      <div className="flex items-start gap-4">
        <button onClick={() => navigate(-1)} className="btn-secondary px-2 py-2 mt-0.5">
          <FiArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold leading-tight">{paper.title || paper.filename}</h1>
          <p className="text-xs text-gray-400 mt-1">
            {paper.pages} pages · Uploaded {formatDate(paper.upload_date)}
          </p>
        </div>
        {(result || (tab === 'keywords' && keywords.length > 0)) && (
          <div className="flex gap-2">
            <button
              className="btn-secondary"
              onClick={() => {
                const content = tab === 'keywords' ? keywords.join(', ') : result
                exportAsText(content, `${tab}-${paper.filename}.txt`)
              }}
            >
              <FiDownload className="w-4 h-4" />
              .txt
            </button>
            <button
              className="btn-primary"
              onClick={() => {
                const tabLabels = { summary: 'Summary', keywords: 'Keywords', explain: 'Explanation', citation: `${citStyle} Citation` }
                const body = tab === 'keywords' ? keywords.join('\n') : result
                exportAsPDF({
                  filename: `${tab}-${paper.filename}`,
                  title: tabLabels[tab],
                  subtitle: paper.title || paper.filename,
                  sections: [{ heading: tabLabels[tab], body }],
                })
              }}
            >
              <FiDownload className="w-4 h-4" />
              PDF
            </button>
          </div>
        )}
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 flex-wrap">
        {TABS.map(({ id: tid, label, icon: Icon }) => (
          <button
            key={tid}
            onClick={() => runFeature(tid)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                        ${tab === tid
                          ? 'bg-primary-600 text-white'
                          : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
        {/* Citation style selector */}
        {tab === 'citation' && (
          <select
            value={citStyle}
            onChange={e => setCitStyle(e.target.value)}
            className="input w-24 ml-2"
          >
            {['APA', 'IEEE', 'MLA'].map(s => <option key={s}>{s}</option>)}
          </select>
        )}
      </div>

      {/* Result area */}
      <div className="card min-h-[200px]">
        {loading
          ? <LoadingSpinner className="py-16" />
          : tab === 'keywords' && keywords.length > 0
            ? (
              <div className="flex flex-wrap gap-2">
                {keywords.map((kw, i) => (
                  <span key={i} className="badge bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-3 py-1">
                    {kw}
                  </span>
                ))}
              </div>
            )
            : result
              ? <pre className="whitespace-pre-wrap text-sm leading-relaxed font-sans">{result}</pre>
              : (
                <div className="flex flex-col items-center justify-center text-gray-400 py-12 gap-2">
                  <FiZap className="w-8 h-8" />
                  <p className="text-sm">Click a tab above to generate AI insights.</p>
                </div>
              )
        }
      </div>
    </div>
  )
}
