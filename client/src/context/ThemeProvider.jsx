import { useEffect, useMemo, useState } from 'react'
import ThemeContext from './theme-context.js'

// Retrueves the user's saved theme preference.
function getInitialTheme() {
  return localStorage.getItem('theme') === 'dark'
}

// Shares the current theme with the rest of the application.
function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(getInitialTheme)

  // Applies the theme and saves it to the browser.
  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const value = useMemo(
    () => ({ isDark, toggleTheme: () => setIsDark((current) => !current) }),
    [isDark],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export default ThemeProvider
