/**
 * Miscellaneous utility helpers.
 */

/** Format bytes to a human-readable string. */
export function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / k ** i).toFixed(1))} ${sizes[i]}`
}

/** Format a date string or Date object to a readable local date. */
export function formatDate(value) {
  if (!value) return '—'
  const d = typeof value === 'string' ? new Date(value) : value
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

/** Truncate a string to maxLen and append ellipsis if needed. */
export function truncate(str, maxLen = 60) {
  if (!str) return ''
  return str.length > maxLen ? `${str.slice(0, maxLen)}…` : str
}

/** Download a blob as a file. */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a   = document.createElement('a')
  a.href    = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/** Export text content as a .txt file. */
export function exportAsText(content, filename = 'export.txt') {
  const blob = new Blob([content], { type: 'text/plain' })
  downloadBlob(blob, filename)
}
