import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/league-spartan/600.css'
import '@fontsource/league-spartan/800.css'
import '@fontsource/space-mono/400.css'
import './styles.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
