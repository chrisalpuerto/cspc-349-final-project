import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle.js'

function HomePage() {
  usePageTitle('Home')

  return (
    <>
      <main className="landing-container">
        <section className="hero-section">
          <p className="eyebrow">Plan smarter. Study better.</p>
          <h1>Welcome to StudySync: sync your work!</h1>
          <p className="hero-description">
            Keep classes, assignments, exams, and study sessions together in one
            simple calendar built for students.
          </p>
          <p className="authors">Created by Christopher Alpuerto and Andrew Garcia</p>
        </section>

        <section className="about-card" aria-labelledby="about-heading">
          <div>
            <p className="eyebrow">What is StudySync?</p>
            <h2 id="about-heading">Your school schedule, all in one place.</h2>
            <p>
              StudySync is a student-focused planning application that helps you
              organize important course dates and quickly see what is coming next.
              Add events, review their details, and keep your academic workload
              easy to follow.
            </p>
          </div>
          <div className="cta-panel">
            <h3>Try it out today!</h3>
            <p>Sign in to get started, or preview the StudySync calendar.</p>
            <div className="landing-actions">
              <Link to="/login" className="button">Go to Login</Link>
              <Link to="/calendar" className="secondary-button">Go to Calendar</Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer"><p>&copy; 2026 StudySync</p></footer>
    </>
  )
}

export default HomePage
