import EventFields from './EventFields.jsx'
import Modal from './Modal.jsx'
import { addEvent } from '../utils/eventStorage.js'

function AddEventModal({ open, onClose, onSave }) {
  const handleSubmit = (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const eventData = {
      title: formData.get('title'),
      course: formData.get('course'),
      type: formData.get("type"),
      date: formData.get("date"),
      time: formData.get("time"),
      description: formData.get("description")
    }

    const newEvent = addEvent(eventData)
    
    onSave(newEvent)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add event"
      subtitle="Add an assignment, exam, or study session to your calendar."
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-body form-grid">
          <EventFields autoFocus />
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save Event</button>
        </div>
      </form>
    </Modal>
  )
}

export default AddEventModal
