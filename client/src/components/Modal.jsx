import { useEffect, useRef } from 'react'

// Displays the close icon for the modal.
function CloseIcon() {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

/*
 * Centered modal built on the native <dialog> element, which gives us
 * focus trapping, Esc-to-close, and an inert background for free.
 * The dialog itself is the full-screen blurred overlay; .modal is the panel.
 */
function Modal({ open, onClose, title, subtitle, children }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
      dialog.querySelector('[data-autofocus]')?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  // Close only when the press both started and ended on the overlay, so a text
  // selection dragged out of the panel doesn't dismiss the modal.
  const pressStartedOnOverlay = useRef(false)

  const handleMouseDown = (event) => {
    pressStartedOnOverlay.current = event.target === event.currentTarget
  }

  const handleOverlayClick = (event) => {
    if (pressStartedOnOverlay.current && event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-overlay"
      aria-labelledby="modal-title"
      onClose={onClose}
      onMouseDown={handleMouseDown}
      onClick={handleOverlayClick}
    >
      {open && (
        <div className="modal">
          <div className="modal-head">
            <div>
              <h2 id="modal-title">{title}</h2>
              {subtitle && <p className="modal-sub">{subtitle}</p>}
            </div>
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
              <CloseIcon />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

export default Modal
