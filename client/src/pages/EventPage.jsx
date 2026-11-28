import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle.js'

function EventPage() {
  usePageTitle('Event Details')

  return (
    <main className="event-details">
      <Link to="/calendar" className="back-link">Back to Calendar</Link>
      <article className="event-card">
        <span className="event-category">Assignment</span>
        <h1>CPSC 349 Project Milestone</h1>
        <p className="event-subtitle">Front End Web Development</p>
        <hr />
        <div className="event-info">
          <p><strong>Course:</strong> CPSC 349</p>
          <p><strong>Date:</strong> October 9, 2026</p>
          <p><strong>Time:</strong> 11:59 PM</p>
          <p><strong>Type:</strong> Assignment</p>
        </div>
        <hr />
        <h2>Description</h2>
        <p>Complete HTML and CSS layout for StudySync project calendar and event management pages.</p>
        <div className="event-actions">
          <Link to="/event/edit" className="button">Edit Event</Link>
          <Link to="/calendar" className="cancel-button">Return to Calendar</Link>
        </div>
      </article>
    </main>
  )
}

export default EventPage
