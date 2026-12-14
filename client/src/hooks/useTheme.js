import { useContext } from 'react'
import ThemeContext from '../context/theme-context.js'

// expose the shared theme state to components and fail fast outside its provider.
function useTheme() {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }

  return context
}

export default useTheme
