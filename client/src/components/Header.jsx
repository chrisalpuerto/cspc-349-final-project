import { NavLink } from 'react-router-dom'
import useTheme from '../hooks/useTheme.js'

function Header() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <header className="site-header">
      <NavLink className="brand" to="/" aria-label="StudySync home">
        StudySync
      </NavLink>
      <nav aria-label="Main navigation">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/calendar">Calendar</NavLink>
        <NavLink to="/login">Login</NavLink>
        <button
          type="button"
          className="theme-button"
          onClick={toggleTheme}
          aria-pressed={isDark}
        >
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>
      </nav>
    </header>
  )
}

export default Header
