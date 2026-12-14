import { useState } from 'react'
import EventFields from './EventFields.jsx'
import Modal from './Modal.jsx'
import { addEvent } from '../utils/api.js'

// Collect and submit a new event from the reusable modal form.
function AddEventModal({ open, onClose, onSave }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Prevent the modal from closing while a save request is in flight.
  const handleClose = () => {
    if (loading) return

    setError('')
    onClose()
  }

  // Validate the form locally before sending it to the protected API route.
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (loading) return

    setLoading(true)
    setError('')
    const formData = new FormData(event.currentTarget)
    const eventData = {
      title: formData.get('title')?.trim() || '',
      course: formData.get('course')?.trim() || '',
      type: formData.get("type"),
      date: formData.get("date"),
      time: formData.get("time") || null,
      description: formData.get("description")?.trim() || ''
    }

    try{
      if(!eventData.title){
        throw new Error('Please enter an event title')
      }

      const newEvent = await addEvent(eventData)
      onSave(newEvent)
    }

    catch (err) {
      setError(err.message || 'Unable to save event.')
    }
    finally{
      setLoading(false)
    }

  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add event"
      subtitle="Add an assignment, exam, or study session to your calendar."
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-body form-grid">
          <EventFields autoFocus />
          {error && (<p className = "auth-message auth-error" role = "alert">{error}</p>)}
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={handleClose} disabled = {loading}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled = {loading}>{loading ? 'Saving...' : 'Save Event'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default AddEventModal
