import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import useTheme from '../hooks/useTheme.js'
import BrandMark from './BrandMark.jsx'
import { getSession, logout } from '../utils/api.js'

const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')

// Inline SVG icons keep the header controls lightweight and accessible.
function SunIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

function Header() {
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  useLocation()

  const session = getSession()

  // Clear the session before returning the user to the login page.
  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true})
  }

  return (
    <header className="site-header">
      <NavLink className="brand" to="/" aria-label="StudySync home">
        <BrandMark />
        StudySync
      </NavLink>
      <nav className="site-nav" aria-label="Main navigation">
        <NavLink to="/" end className={navClass}>Home</NavLink>
        <NavLink to="/calendar" className={navClass}>Calendar</NavLink>
        {session ? ( <button type = "button" className="nav-link logout-button" onClick = {handleLogout}>Logout</button>) : (
          <NavLink to="/login" className={navClass}>Login</NavLink>
        )}
        <span className="nav-divider" aria-hidden="true" />
        <button
          type="button"
          className="theme-button"
          onClick={toggleTheme}
          aria-pressed={isDark}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
          {isDark ? 'Light' : 'Dark'}
        </button>
      </nav>
    </header>
  )
}

export default Header
