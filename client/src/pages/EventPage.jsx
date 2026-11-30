import { Link, useParams, useNavigate } from 'react-router-dom'
import BackLink from '../components/BackLink.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { getEvent, deleteEvent } from '../utils/eventStorage.js'

const eventTypes = {
  assignment: 'Assignment',
  exam: 'Exam',
  study: 'Study Session',
  personal: 'Personal',
  holiday: 'Holiday'
}

function EventPage() {
  usePageTitle('Event Details')

  const {id} = useParams()
  const navigate = useNavigate()
  const event = getEvent(id)

  if(!event){
    return(
      <main className='page page-narrow'>
        <BackLink to="/calendar">Back to Calendar</BackLink>
        <h1>Event not found</h1>
      </main>
    )
  }

  const eventType = eventTypes[event.type] || event.type

  const formattedDate = event.date ? new Date(`${event.date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
  : 'Not specified'

  const formattedTime = event.time ? new Date(`2000-01-01T${event.time}`).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  :'Not specified'

  const details = [
    {label: 'Course', value: event.course || 'Not specified'},
    {label: 'Date', value: formattedDate },
    {label: 'Time', value: formattedTime},
    {label: 'Type', value: eventType},
  ]

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${event.title}"?`)){
      deleteEvent(id)
      navigate('/calendar')
    }
  }

  return (
    <main className="page page-narrow">
      <BackLink to="/calendar">Back to Calendar</BackLink>
      <article className="card event-card">
        <div className="card-body">
          <div className="event-head">
            <span className="badge">{eventType}</span>
            <h1>{event.title}</h1>
            <p className="page-sub">{event.course}</p>
          </div>

          <dl className="stat-grid">
            {details.map(({ label, value }) => (
              <div className="stat" key={label}>
                <dt>{label}</dt>
                <dd className="num">{value}</dd>
              </div>
            ))}
          </dl>

          <h2 className="sec-label">Description</h2>
          <p className="event-description">
            {event.description || 'No description provided.'}
          </p>

          <div className="button-row">
            <Link to={`/event/${id}/edit`} className="btn btn-primary">Edit Event</Link>
            <Link to="/calendar" className="btn btn-ghost">Return to Calendar</Link>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete Event</button>
          </div>
        </div>
      </article>
    </main>
  )
}

export default EventPage
