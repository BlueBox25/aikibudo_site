import { useCallback, useEffect, useState } from 'react'

/**
 * Read straight from the S3 bucket, so an updated file shows on the next page
 * load. The bucket's CORS rules list only the live domains, so in development
 * the request goes through the Vite proxy (see vite.config.js).
 */
const EVENTS_URL = import.meta.env.DEV
  ? '/date/evenimente.json'
  : 'https://aikido-bucuresti-evenimente.s3.eu-central-1.amazonaws.com/aikibudo-events.json'

export function useEvents() {
  const [state, setState] = useState({ events: null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const abort = new AbortController()
    // `no-cache`: the bucket sets no Cache-Control, so always revalidate.
    fetch(EVENTS_URL, { cache: 'no-cache', signal: abort.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Eroare ${response.status}`)
        return response.json()
      })
      .then((payload) => {
        if (!Array.isArray(payload?.events)) throw new Error('Format neașteptat')
        setState({ events: payload.events, error: null })
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ events: null, error })
      })
    return () => abort.abort()
  }, [attempt])

  const reload = useCallback(() => {
    setState({ events: null, error: null })
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, reload }
}
