import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { initBotId } from 'botid/client/core'
import './index.css'
import App from './App.jsx'

// Invisible bot check (Vercel BotID): marks the chat's requests so api/chat.js can verify them.
initBotId({ protect: [{ path: '/api/chat', method: 'POST' }] })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
