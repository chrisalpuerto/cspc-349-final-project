import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle.js'

// Public landing page that introduces StudySync and links to the application.
function HomePage() {
  usePageTitle('Home')

  return (
    <>
      <main className="landing">
        <div className="landing-inner">
          <section className="hero">
            <p className="overline animate-element">Plan smarter. Study better.</p>
            <h1 className="display animate-element animate-delay-100">Welcome to StudySync: sync your work!</h1>
            <p className="hero-description animate-element animate-delay-200">
              Keep classes, assignments, exams, and study sessions together in one
              simple calendar built for students.
            </p>
            <div className="button-row animate-element animate-delay-300">
              <Link to="/login" className="btn btn-primary">Get started</Link>
              <Link to="/calendar" className="btn btn-ghost">View calendar</Link>
            </div>
            <p className="authors animate-element animate-delay-300">Created by Christopher Alpuerto and Andrew Garcia</p>
          </section>

          <section className="card animate-element animate-delay-400" aria-labelledby="about-heading">
            <div className="card-head">
              <h2 id="about-heading">What is StudySync?</h2>
              <span className="sub">About</span>
            </div>
            <div className="card-body about-body">
              <div>
                <h3>Your school schedule, all in one place.</h3>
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
                <div className="button-row">
                  <Link to="/login" className="btn btn-primary btn-sm">Go to Login</Link>
                  <Link to="/calendar" className="btn btn-ghost btn-sm">Go to Calendar</Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <footer className="site-footer"><p>&copy; 2026 StudySync</p></footer>
    </>
  )
}

export default HomePage
