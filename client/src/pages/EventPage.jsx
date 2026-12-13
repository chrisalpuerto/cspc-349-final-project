import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import BackLink from '../components/BackLink.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { getEvent, updateEvent, deleteEvent } from '../utils/api.js'
import { formatEventType, formatEventTime } from '../utils/eventFormat.js'

// Displays the selected event and its available actions.
function EventPage() {
  usePageTitle('Event Details')

  const {id} = useParams()
  const navigate = useNavigate()
  
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    // Retrieves the selected event from the backend.
    const loadEvent = async () => {
      setLoading(true)
      setError('')
      setEvent(null)

      try{
        const data = await getEvent(id)

        if (!cancelled) {
          setEvent({
            ...data,
            date: String(data.date).slice(0, 10)
          })
        }
      }

        catch (err) {
          if (!cancelled){
            setError(err.message || 'Unable to load event.')
          }
        }

        finally{
          if (!cancelled){
            setLoading(false)
          }
        }
    }

    loadEvent()

    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return(
      <main className="page page-narrow">
        <BackLink to="/calendar">Back to Calendar</BackLink>
        <h1>Loading event...</h1>
      </main>
    )
  }

  if(!event){
    return(
      <main className='page page-narrow'>
        <BackLink to="/calendar">Back to Calendar</BackLink>
        <h1>Unable to load event</h1>
        <p>{error || 'Event not found.'}</p>
      </main>
    )
  }

  const eventType = formatEventType(event.type)

  const formattedDate = event.date ? new Date(`${event.date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
  : 'Not specified'

  const formattedTime = formatEventTime(event.time) || 'Not specified'

  const details = [
    {label: 'Course', value: event.course || 'Not specified'},
    {label: 'Date', value: formattedDate },
    {label: 'Time', value: formattedTime},
    {label: 'Type', value: eventType},
  ]

  // Updates the completion status of the event.
  const handleComplete = async () => {
    if (saving) return

    setSaving(true)
    setError('')

    try {
      const updated = await updateEvent(id, {completed: !event.completed})
      setEvent({...updated, date: String(updated.date).slice(0, 10)})
    }

    catch (err) {
      setError(err.message || 'Unable to update event.')
    }

    finally {
      setSaving(false)
    }
    
  }

  // Deletes the selected event after user confirmation.
  const handleDelete = async () => {
    if (saving) return

    if (!window.confirm(`Are you sure you want to delete "${event.title}"?`)){
      return
    }

    setSaving(true)
    setError('')

    try{
      await deleteEvent(id)
      navigate('/calendar', { replace : true })
    }

    catch (err) {
      setError(err.message || 'Unable to delete event.')
    }

    finally {
      setSaving(false)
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
            <button type="button" className="btn btn-ghost" onClick={handleComplete} disabled={saving}>{event.completed ? 'Mark as Pending' : 'Mark as Completed'}</button>
            <Link to="/calendar" className="btn btn-ghost">Return to Calendar</Link>
            <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={saving}>Delete Event</button>
          </div>
        </div>
      </article>
    </main>
  )
}

export default EventPage
