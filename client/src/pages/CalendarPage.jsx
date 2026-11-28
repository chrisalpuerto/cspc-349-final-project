import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle.js'

const events = {
  9: { label: 'CPSC 349 Project', className: '' },
  11: { label: 'Study Session', className: 'study' },
  14: { label: 'Midterm Exam', className: 'exam' },
  27: { label: 'Assignment Due', className: '' },
  31: { label: 'Halloween', className: 'holiday', isLink: false },
}

function CalendarPage() {
  usePageTitle('Calendar')

  return (
    <main className="calendar-container">
      <div className="calendar-header">
        <h1>October 2026</h1>
        <Link to="/event/edit" className="button">Add Event</Link>
      </div>
      <section className="calendar-grid" aria-label="October 2026 calendar">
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
      </section>
    </main>
  )
}

export default CalendarPage
