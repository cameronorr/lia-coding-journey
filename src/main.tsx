import '@fontsource/m-plus-1-code/latin-400.css'
import '@fontsource/m-plus-1-code/latin-600.css'
import '@fontsource/m-plus-rounded-1c/latin-500.css'
import '@fontsource/m-plus-rounded-1c/latin-800.css'
import '@fontsource/jersey-10/latin-400.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { startSyncing } from './lib/account'
import { ownerFeedback } from './lib/feedback'
import './styles.css'

startSyncing()
ownerFeedback()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
