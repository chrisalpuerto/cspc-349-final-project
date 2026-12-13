import { useContext } from 'react'
import ThemeContext from '../context/theme-context.js'

// Allows components to access and change the theme.
function useTheme() {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }

  return context
}

export default useTheme
