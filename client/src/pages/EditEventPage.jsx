import { Link } from 'react-router-dom'
import BackLink from '../components/BackLink.jsx'
import EventFields from '../components/EventFields.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

function EditEventPage() {
  usePageTitle('Edit Event')

  return (
    <main className="page page-narrow">
      <BackLink to="/calendar">Back to Calendar</BackLink>
      <div className="page-head">
        <div>
          <h1 id="edit-event-heading">Edit Event</h1>
          <p className="page-sub">Update the details for this event.</p>
        </div>
      </div>
      <section className="card" aria-labelledby="edit-event-heading">
        <form onSubmit={(event) => event.preventDefault()}>
          <div className="card-body form-grid">
            <EventFields />
          </div>
          <div className="form-actions">
            <Link to="/event" className="btn btn-ghost">Cancel</Link>
            <button type="submit" className="btn btn-primary">Save Event</button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default EditEventPage
