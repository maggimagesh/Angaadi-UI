/** Local date and time for a timestamp, in the browser's own format. */
export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString()
}

/** Human-readable size, such as 512 B, 1.5 KB or 12 MB. */
export function formatBytes(bytes: number): string {
  if (bytes === 0) {
    return '0 B'
  }
  const units = ['B', 'KB', 'MB', 'GB']
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const size = bytes / 1024 ** unitIndex
  return `${size.toFixed(size >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}
