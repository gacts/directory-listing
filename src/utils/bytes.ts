/** Converts a byte count into a human-readable string (e.g. `1.5 KB`). */
export const humanizeBytes = (n: number): string => {
  if (n === 0) {
    return '0 B'
  }

  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  const i = Math.floor(Math.log(n) / Math.log(1024))

  return parseFloat((n / Math.pow(1024, i)).toFixed(2)) + ' ' + sizes[i]
}
