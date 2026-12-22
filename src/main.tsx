import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { applyLang, LangProvider, readStoredLang } from './i18n'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/ui.css'

// Apply the stored language before the first paint so Arabic visitors never
// see a flash of the Latin fonts or the left-to-right layout.
const initialLang = readStoredLang()
applyLang(initialLang)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider initialLang={initialLang}>
      <App />
    </LangProvider>
  </StrictMode>,
)
