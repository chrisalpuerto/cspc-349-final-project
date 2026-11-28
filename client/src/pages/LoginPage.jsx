import usePageTitle from '../hooks/usePageTitle.js'

function LoginPage() {
  usePageTitle('Login')
  const preventSubmit = (event) => event.preventDefault()

  return (
    <main className="auth-container">
      <section className="auth-intro">
        <p className="eyebrow">Welcome back</p>
        <h1>Sync your schedule and stay on track.</h1>
        <p>Log in to manage your classes, deadlines, and study sessions. New to StudySync? Create an account to get started.</p>
      </section>
      <div className="auth-grid">
        <section className="auth-card" aria-labelledby="login-heading">
          <h2 id="login-heading">Log in</h2>
          <p className="auth-subtitle">Enter your account information.</p>
          <form className="auth-form" onSubmit={preventSubmit}>
            <label htmlFor="login-email">Email address</label>
            <input type="email" id="login-email" name="email" placeholder="student@example.com" autoComplete="email" required />
            <label htmlFor="login-password">Password</label>
            <input type="password" id="login-password" name="password" placeholder="Enter your password" autoComplete="current-password" required />
            <button type="submit" className="button">Log In</button>
          </form>
        </section>
        <section className="auth-card signup-card" aria-labelledby="signup-heading">
          <h2 id="signup-heading">Create an account</h2>
          <p className="auth-subtitle">Sign up and start organizing your work.</p>
          <form className="auth-form" onSubmit={preventSubmit}>
            <label htmlFor="signup-name">Full name</label>
            <input type="text" id="signup-name" name="name" placeholder="Your name" autoComplete="name" required />
            <label htmlFor="signup-email">Email address</label>
            <input type="email" id="signup-email" name="email" placeholder="student@example.com" autoComplete="email" required />
            <label htmlFor="signup-password">Create a password</label>
            <input type="password" id="signup-password" name="password" placeholder="Choose a password" autoComplete="new-password" minLength="8" required />
            <button type="submit" className="button">Sign Up</button>
          </form>
        </section>
      </div>
    </main>
  )
}

export default LoginPage
