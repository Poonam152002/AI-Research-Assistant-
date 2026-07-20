/**
 * pdfExport.js
 *
 * Client-side PDF generation using jsPDF.
 * Provides a single `exportAsPDF(options)` function used across all pages
 * that need to export content to PDF.
 */
import jsPDF from 'jspdf'

const MARGIN       = 15   // mm
const PAGE_WIDTH   = 210  // A4
const PAGE_HEIGHT  = 297  // A4
const CONTENT_W    = PAGE_WIDTH - MARGIN * 2
const LINE_HEIGHT  = 6    // mm per text line
const FOOTER_H     = 10   // mm reserved at bottom

/**
 * Export content as a styled PDF file.
 *
 * @param {object}   opts
 * @param {string}   opts.filename    - Output filename (e.g. "summary.pdf")
 * @param {string}   opts.title       - Document title shown at top
 * @param {string}   [opts.subtitle]  - Optional subtitle / paper name
 * @param {Array<{heading: string, body: string}>} opts.sections
 *   Each section has a heading and a body string (may contain \n).
 */
export function exportAsPDF({ filename, title, subtitle = '', sections = [] }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  let y = MARGIN

  // ── Helper: add a new page and reset Y ─────────────────────────────────
  const newPage = () => {
    doc.addPage()
    y = MARGIN
    _drawFooter(doc)
  }

  // ── Helper: ensure space for `needed` mm, add page if not enough ────────
  const ensureSpace = (needed) => {
    if (y + needed > PAGE_HEIGHT - FOOTER_H) newPage()
  }

  // ── Helper: render wrapped text, returns new Y ──────────────────────────
  const addWrappedText = (text, fontSize, color = [30, 30, 30]) => {
    doc.setFontSize(fontSize)
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(text, CONTENT_W)
    lines.forEach((line) => {
      ensureSpace(LINE_HEIGHT)
      doc.text(line, MARGIN, y)
      y += LINE_HEIGHT
    })
  }

  // Draw footer on current page
  _drawFooter(doc)

  // ── Title block ─────────────────────────────────────────────────────────
  // Blue banner
  doc.setFillColor(37, 99, 235) // primary-600
  doc.rect(0, 0, PAGE_WIDTH, 32, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(255, 255, 255)
  doc.text(title, MARGIN, 14)

  if (subtitle) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(200, 220, 255)
    const subLines = doc.splitTextToSize(subtitle, CONTENT_W)
    doc.text(subLines[0], MARGIN, 22)
  }

  // Date line
  doc.setFontSize(8)
  doc.setTextColor(180, 210, 255)
  const dateStr = new Date().toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
  })
  doc.text(`Generated: ${dateStr}`, MARGIN, 29)

  y = 40

  // ── Sections ────────────────────────────────────────────────────────────
  sections.forEach(({ heading, body }) => {
    if (!body?.trim()) return

    ensureSpace(12)

    // Section heading
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(37, 99, 235)
    doc.text(heading, MARGIN, y)
    y += 2

    // Underline
    doc.setDrawColor(37, 99, 235)
    doc.setLineWidth(0.3)
    doc.line(MARGIN, y, MARGIN + CONTENT_W, y)
    y += 5

    // Body text
    doc.setFont('helvetica', 'normal')
    addWrappedText(body, 9.5, [40, 40, 40])
    y += 4
  })

  // ── Save ────────────────────────────────────────────────────────────────
  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`)
}

/** Draw page number footer on the current last page. */
function _drawFooter(doc) {
  const pageCount = doc.internal.getNumberOfPages()
  doc.setPage(pageCount)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(160, 160, 160)
  doc.text(
    `AI Research Assistant  ·  Page ${pageCount}`,
    MARGIN,
    PAGE_HEIGHT - 5,
  )
}
