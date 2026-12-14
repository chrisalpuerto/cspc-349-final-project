import { useEffect, useMemo, useState } from 'react'
import ThemeContext from './theme-context.js'

// read the user's saved preference before the first render.
function getInitialTheme() {
  return localStorage.getItem('theme') === 'dark'
}

function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(getInitialTheme)

  // apply the preference to the document and persist future changes.
  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }, [isDark])

  // memoize the context value so consumers update only when the theme changes.
  const value = useMemo(
    () => ({ isDark, toggleTheme: () => setIsDark((current) => !current) }),
    [isDark],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export default ThemeProvider
