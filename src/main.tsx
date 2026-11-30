import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { useHood } from './store/useHood'

declare global { interface Window { __hood?: typeof useHood } }
// Dev only: lets automated browser checks drive the simulated world.
if (import.meta.env.DEV) window.__hood = useHood

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Fade out the static boot screen from index.html once React has painted.
requestAnimationFrame(() => {
  const boot = document.getElementById('boot')
  if (!boot) return
  boot.style.opacity = '0'
  boot.style.pointerEvents = 'none'
  window.setTimeout(() => { boot.style.visibility = 'hidden' }, 400)
})
