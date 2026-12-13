import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import BackLink from '../components/BackLink.jsx'
import EventFields from '../components/EventFields.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { getEvent, updateEvent } from '../utils/api.js'

// Displays the form for editing an existing event.
function EditEventPage() {
  usePageTitle('Edit Event')

  const {id} = useParams()
  const navigate = useNavigate()

  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    // Loads the existing event information into the form.
    const loadEvent = async () => {
      setLoading(true)
      setError('')
      setEvent(null)

      try {
        const data = await getEvent(id)

        if (!cancelled) {
          setEvent({...data, date: String(data.date).slice(0, 10), time: data.time || '', course: data.course || '', description: data.description || ''})
        }
      }

      catch (err) {
        if (!cancelled) {
          setError(error.message || 'Unable to load event.')
        }
      }

      finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadEvent()

    return () => {
      cancelled = true
    }
  }, [id])

  // Sends the updated event information to the backend.
  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault()

    if (saving) return

    setSaving(true)
    setError('')

    try {

      const formData = new FormData(submitEvent.currentTarget)

      const updatedData = {
        title: formData.get('title')?.trim() || '',
        course: formData.get('course')?.trim() || '',
        type: formData.get('type'),
        date: formData.get('date')?.trim(),
        time: formData.get('time')?.trim() || null,
        description: formData.get('description')?.trim() || '',
      }

      if (!updatedData.title) {
        throw new Error('Please enter an event title.')
      }

      await updateEvent(id, updatedData)
      navigate(`/event/${id}`, { replace: true})
    }
    
    catch (err) {
      setError(err.message || 'Unable to save event.')
    }

    finally {
      setSaving(false)
    }
  }

  if (loading) {
    return(
      <main className = "page page-narrow">
        <BackLink to="/calendar">Back to Calendar</BackLink>
        <h1>Loading event...</h1>
      </main>
    )
  }

  if(!event) {
    return (
      <main className="page page-narrow">
        <BackLink to="/calendar">Back to Calendar</BackLink>
        <h1>Unable to load event</h1>
        <p>{error || 'Event not found.'}</p>
      </main>
    )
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
            {error && (<p className="auth-message auth-error" role="alert">{error}</p>)}
          </div>
          <div className="form-actions">
            <Link to={`/event/${id}`} className="btn btn-ghost">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Event'}</button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default EditEventPage
