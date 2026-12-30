import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { fetchContent } from './api/client'
import './index.css'

// The layout decides where each route lands — top of page, or an anchor a
// redirect pointed at. Left on 'auto', the browser restores its own remembered
// position on reload and overrides that decision.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

// The built page already shows its text, so wait for the content before taking
// over: rendering earlier would swap that text for a loading spinner. On failure
// the app renders anyway and reports the error itself.
fetchContent()
  .catch(() => null)
  .then((initial) => {
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <BrowserRouter>
          <App initial={initial} />
        </BrowserRouter>
      </React.StrictMode>,
    )
  })
