import { useEffect, useMemo, useState } from 'react'
import ThemeContext from './theme-context.js'

function getInitialTheme() {
  return localStorage.getItem('theme') === 'dark'
}

// Shares the current theme with the rest of the application.
function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(getInitialTheme)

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
