import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AddEventModal from '../components/AddEventModal.jsx'
import Toast from '../components/Toast.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

const TOAST_DURATION_MS = 2600

const events = {
  9: { label: 'CPSC 349 Project', className: '' },
  11: { label: 'Study Session', className: 'study' },
  14: { label: 'Midterm Exam', className: 'exam' },
  27: { label: 'Assignment Due', className: '' },
  31: { label: 'Halloween', className: 'holiday', isLink: false },
}

function CalendarPage() {
  usePageTitle('Calendar')
  const [isAdding, setIsAdding] = useState(false)
  const [showToast, setShowToast] = useState(false)

  useEffect(() => {
    if (!showToast) return undefined
    const timer = setTimeout(() => setShowToast(false), TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [showToast])

  const handleSave = () => {
    setIsAdding(false)
    setShowToast(true)
  }

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>October 2026</h1>
          <p className="page-sub">{Object.keys(events).length} events this month</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setIsAdding(true)}>
          <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Event
        </button>
      </div>
      <section className="card">
        <div className="calendar-grid" aria-label="October 2026 calendar">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div className="day-name" key={day}>{day}</div>
          ))}
          {Array.from({ length: 4 }, (_, index) => (
            <div className="empty-day" aria-hidden="true" key={`empty-${index}`} />
          ))}
          {Array.from({ length: 31 }, (_, index) => index + 1).map((day) => {
            const event = events[day]
            return (
              <div className="day" key={day}>
                <span className="day-number">{day}</span>
                {event && (event.isLink === false ? (
                  <span className={`event ${event.className}`}>{event.label}</span>
                ) : (
                  <Link to="/event" className={`event ${event.className}`}>{event.label}</Link>
                ))}
              </div>
            )
          })}
        </div>
      </section>
      <AddEventModal open={isAdding} onClose={() => setIsAdding(false)} onSave={handleSave} />
      <Toast message="Event saved" visible={showToast} />
    </main>
  )
}

export default CalendarPage
