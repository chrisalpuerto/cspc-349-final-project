import { Link, useParams, useNavigate } from 'react-router-dom'
import BackLink from '../components/BackLink.jsx'
import EventFields from '../components/EventFields.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { getEvent, updateEvent } from '../utils/eventStorage.js'

function EditEventPage() {
  usePageTitle('Edit Event')

  const {id} = useParams()
  const navigate = useNavigate()
  const event = getEvent(id)

  if(!event) {
    return (
      <main className="page page-narrow">
        <BackLink to="/calendar">Back to Calendar</BackLink>
        <h1>Event not found</h1>
      </main>
    )
  }

  const handleSubmit = (submitEvent) => {
    submitEvent.preventDefault()

    const formData = new FormData(submitEvent.currentTarget)

    const updatedData = {
      title: formData.get('title'),
      course: formData.get('course'),
      type: formData.get('type'),
      date: formData.get('date'),
      time: formData.get('time'),
      description: formData.get('description'),
    }

    updateEvent(id, updatedData)
    navigate(`/event/${id}`)
  }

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
        <form onSubmit={handleSubmit}>
          <div className="card-body form-grid">
            <EventFields event={event} key={id} />
          </div>
          <div className="form-actions">
            <Link to={`/event/${id}`} className="btn btn-ghost">Cancel</Link>
            <button type="submit" className="btn btn-primary">Save Event</button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default EditEventPage
