import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { PaginaPainel } from './components/PaginaPainel.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PaginaPainel />
  </StrictMode>,
)
