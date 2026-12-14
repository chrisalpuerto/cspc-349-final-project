import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AddEventModal from '../components/AddEventModal.jsx'
import Toast from '../components/Toast.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { getEvents } from '../utils/api.js'
import { formatEventType, formatEventTime } from '../utils/eventFormat.js'

const TOAST_DURATION_MS = 2600

function CalendarPage() {
  usePageTitle('Calendar')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState([])
  const [isAdding, setIsAdding] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  // derive the API date range and calendar grid from the selected month.
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`
  const monthEvents = events.filter(event => event.date?.startsWith(monthPrefix + '-'))

  // Calculates the days needed to fill the calendar grid.
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const trailDays = 42 - firstDay - daysInMonth

  const monthName = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  })


  // Formats dates for API requests
  const formatDate = (day) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }

  const startDate = formatDate(1)
  const endDate = formatDate(daysInMonth)

  useEffect(() => {
    let cancelled = false

    // Retrieves events from the database to the API
    const loadEvents = async () => {
      setLoading(true)
      setError('')
      setEvents([])

      try{
        const data = await getEvents(startDate, endDate)

        if (!cancelled){
          setEvents(data.map(event => ({
            ...event,
            id: String(event.id),
            date: String(event.date).slice(0, 10),
            time: event.time || '',
            course: event.course || '',
            description: event.description || ''
          })))
        }
      }

      catch (err){
        if (!cancelled){
          setError(err.message || 'Unable to load events.')
        }
      }

      finally{
        if (!cancelled){
          setLoading(false)
        }
      }
    }

    loadEvents()

    return () => {
      cancelled = true
    }
  }, [startDate, endDate, refreshKey])
  
  // Moves the calendar forward or backward by one month
  const changeMonth = (direction) => {
    setCurrentDate(previous => new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      )
    )
  }

  const today = new Date()

  // Checks if the calendar cell is showing today's date
  const isToday = (day) => {
    return(
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    )
  }

  useEffect(() => {
    if (!showToast) return undefined
    // Hides the notification after a couple seconds.
    const timer = setTimeout(() => setShowToast(false), TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [showToast])

  // Refreshes the calendar after an event is saved.
  const handleSave = () => {
    setIsAdding(false)
    setShowToast(true)
    setRefreshKey(previous => previous + 1)
  }

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>{monthName}</h1>
          <p className="page-sub">{loading
            ? 'Loading events...' : error ? 'Unable to load events' : `${monthEvents.length} ${monthEvents.length === 1 ? 'event' : 'events'} this month`}</p>
          <div className="calendar-navigation">
            <button type="button" className="btn btn-ghost" aria-label="Previous Month" onClick={() => changeMonth(-1)}>
              ‹
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setCurrentDate(new Date())}>
              Today
            </button>
            <button type="button" className="btn btn-ghost" aria-label="Next month" onClick={() => changeMonth(1)}>
              ›
            </button>
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setIsAdding(true)}>
          <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Event
        </button>
      </div>
      {error && (<p className = "auth-message auth-error" role = "alert">{error}</p>)}
      <section className="card">
        <div className="calendar-grid" aria-label={`${monthName} calendar`}
          aria-busy={loading}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div className="day-name" key={day}>{day}</div>
          ))}
          {Array.from({ length: firstDay }, (_, index) => (
            <div className="empty-day" aria-hidden="true" key={`empty-${index}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, index) => index + 1).map((day) => {
            const dayEvents = monthEvents
              .filter(event => event.date === formatDate(day))
              .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))
            return (
              <div className={`day ${isToday(day) ? 'today' : ''}`} key={day}>
                <span className="day-number">{day}</span>
                {dayEvents.map(event => {
                  const time = formatEventTime(event.time)
                  const type = formatEventType(event.type)
                  const course = event.course?.trim()
                  const meta = [time, type, course].filter(Boolean).join(' · ')
                  return (
                    <Link key={event.id}
                      to={`/event/${event.id}`}
                      className={`event ${event.type || ''} ${event.completed ? 'completed' : ''}`}
                      title={meta ? `${event.title} — ${meta}` : event.title}
                    >
                      <span className="event-title">{event.completed && (<span className="completion-checl">✓ </span>)}{event.title}</span>
                      {meta && (
                        <span className="event-meta">
                          {time && <span className="event-time">{time}</span>}
                          {type && <span>{type}</span>}
                          {course && <span>{course}</span>}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>
            )
          })}
          {Array.from({ length: trailDays }, (_, index) => (
          <div className="empty-day" aria-hidden="true" key={`trailing-${index}`}/>
          ))}
        </div>
      </section>
      <AddEventModal open={isAdding} onClose={() => setIsAdding(false)} onSave={handleSave} />
      <Toast message="Event saved" visible={showToast} />
    </main>
  )
}

export default CalendarPage
