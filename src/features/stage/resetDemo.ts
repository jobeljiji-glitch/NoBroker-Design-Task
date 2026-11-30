import { useHood } from '../../store/useHood'

/** Restores the seed (store + localStorage `hood-library-v1`) and reloads at the home route, so every phone's router starts fresh. */
export function resetDemo() {
  useHood.getState().reset()
  window.location.hash = '#/'
  window.location.reload()
}
