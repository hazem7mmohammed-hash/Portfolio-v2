import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { LangProvider, readStoredLang } from './i18n'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/ui.css'

// Apply the stored language before the first paint so Arabic visitors never
// see a flash of the Latin fonts.
const initialLang = readStoredLang()
document.documentElement.lang = initialLang

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider initialLang={initialLang}>
      <App />
    </LangProvider>
  </StrictMode>,
)
