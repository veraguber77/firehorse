import { useCallback, useState } from 'react'

const STORAGE_KEY = 'firehorse-theme'

/**
 * Light/dark theme state. The initial value is whatever the inline script in
 * index.html put on <html data-theme> (saved choice, else system preference).
 */
export function useTheme() {
  const [theme, setThemeState] = useState(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )

  const setTheme = useCallback((next) => {
    // Switch every colour in the same frame: with transitions off while the new theme's styles
    // are worked out (the read below forces that), nothing fades while the rest snaps.
    const html = document.documentElement
    html.classList.add('theme-switching')
    html.dataset.theme = next
    void html.offsetWidth
    html.classList.remove('theme-switching')
    // The browser's own bar follows the page background, as in index.html.
    document.querySelectorAll('meta[name="theme-color"]').forEach((tag) => {
      tag.content = next === 'dark' ? '#030625' : '#F6F5EC'
    })
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage unavailable — the theme still applies for this page view.
    }
    setThemeState(next)
  }, [])

  return [theme, setTheme]
}
