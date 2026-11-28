import EventFields from './EventFields.jsx'
import Modal from './Modal.jsx'

function AddEventModal({ open, onClose, onSave }) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSave()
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
