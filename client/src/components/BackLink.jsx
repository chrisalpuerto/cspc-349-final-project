import { Link } from 'react-router-dom'

// Reusable secondary navigation control for detail and edit pages.
function BackLink({ to, children }) {
  return (
    <Link to={to} className="btn btn-ghost btn-sm back-link">
      <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {children}
    </Link>
  )
}

export default BackLink
