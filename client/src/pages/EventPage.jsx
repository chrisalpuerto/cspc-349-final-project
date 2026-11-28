import { Link } from 'react-router-dom'
import BackLink from '../components/BackLink.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

const details = [
  { label: 'Course', value: 'CPSC 349' },
  { label: 'Date', value: 'October 9, 2026' },
  { label: 'Time', value: '11:59 PM' },
  { label: 'Type', value: 'Assignment' },
]

function EventPage() {
  usePageTitle('Event Details')

  return (
    <main className="page page-narrow">
      <BackLink to="/calendar">Back to Calendar</BackLink>
      <article className="card event-card">
        <div className="card-body">
          <div className="event-head">
            <span className="badge">Assignment</span>
            <h1>CPSC 349 Project Milestone</h1>
            <p className="page-sub">Front End Web Development</p>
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
            Complete HTML and CSS layout for StudySync project calendar and event management pages.
          </p>

          <div className="button-row">
            <Link to="/event/edit" className="btn btn-primary">Edit Event</Link>
            <Link to="/calendar" className="btn btn-ghost">Return to Calendar</Link>
          </div>
        </div>
      </article>
    </main>
  )
}

export default EventPage
