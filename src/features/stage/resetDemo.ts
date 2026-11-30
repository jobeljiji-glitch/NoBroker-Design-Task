export const STORAGE_KEY = 'hood-library-v1'

/** Clears all simulated data and reloads at the home route. */
export function resetDemo() {
  try { localStorage.removeItem(STORAGE_KEY) } catch { /* private mode */ }
  window.location.hash = '#/'
  window.location.reload()
}
