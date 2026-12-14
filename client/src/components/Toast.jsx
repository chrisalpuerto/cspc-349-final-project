// Present short-lived status feedback without interrupting the current page.
function Toast({ message, visible }) {
  return (
    <div
      className={visible ? 'toast toast-visible' : 'toast'}
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
    >
      <span className="toast-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
      {message}
    </div>
  )
}

export default Toast
