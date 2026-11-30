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
