import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle.js'

function EditEventPage() {
  usePageTitle('Edit Event')

  return (
    <main className="event-details">
      <Link to="/calendar" className="back-link">Back to Calendar</Link>
      <section className="event-card" aria-labelledby="edit-event-heading">
        <h1 id="edit-event-heading">Create / Edit Event</h1>
        <p className="event-subtitle">Organize your assignments, exams, and study sessions.</p>
        <form className="event-form" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="event-title">Event Title</label>
          <input type="text" id="event-title" name="title" placeholder="Enter Event Title" required />
          <label htmlFor="event-course">Course</label>
          <input type="text" id="event-course" name="course" placeholder="Example: CPSC 349" />
          <label htmlFor="event-type">Event Type</label>
          <select id="event-type" name="type" defaultValue="assignment">
            <option value="assignment">Assignment</option>
            <option value="exam">Exam</option>
            <option value="study">Study Session</option>
            <option value="personal">Personal</option>
          </select>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="event-date">Date</label>
              <input type="date" id="event-date" name="date" required />
            </div>
            <div className="form-group">
              <label htmlFor="event-time">Time</label>
              <input type="time" id="event-time" name="time" />
            </div>
          </div>
          <label htmlFor="event-description">Description</label>
          <textarea id="event-description" name="description" rows="5" placeholder="Add event details..." />
          <div className="event-actions">
            <button type="submit" className="button">Save Event</button>
            <Link to="/calendar" className="cancel-button">Cancel</Link>
          </div>
        </form>
      </section>
    </main>
  )
}

export default EditEventPage
