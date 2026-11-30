import { useState } from 'react'
import BrandMark from '../components/BrandMark.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

const modes = {
  login: {
    title: 'Welcome back',
    subtitle: 'Log in to manage your classes, deadlines, and study sessions.',
    submit: 'Log in',
    prompt: "Don't have an account?",
    switchLabel: 'Register',
  },
  register: {
    title: 'Create account',
    subtitle: 'Sign up and start organizing your work in one place.',
    submit: 'Create account',
    prompt: 'Already have an account?',
    switchLabel: 'Log in',
  },
}

function LoginPage() {
  const [mode, setMode] = useState('login')
  const [hasSwitched, setHasSwitched] = useState(false)
  const isLogin = mode === 'login'
  const copy = modes[mode]

  usePageTitle(isLogin ? 'Login' : 'Register')

  const preventSubmit = (event) => event.preventDefault()
  const switchMode = () => {
    setMode(isLogin ? 'register' : 'login')
    setHasSwitched(true)
  }
  // Stagger the form on first load; after a mode switch it enters right away.
  const formClass = hasSwitched ? 'auth-form animate-element' : 'auth-form animate-element animate-delay-300'

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="animate-element">
          <BrandMark large />
        </div>
        <h1 id="auth-heading" className="animate-element animate-delay-100">{copy.title}</h1>
        <p className="auth-subtitle animate-element animate-delay-200">{copy.subtitle}</p>

        <form key={mode} className={formClass} onSubmit={preventSubmit}>
          {!isLogin && (
            <div className="field">
              <label htmlFor="auth-name">Full name</label>
              <div className="glass">
                <input type="text" id="auth-name" name="name" placeholder="Your name" autoComplete="name" required />
              </div>
            </div>
          )}
          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <div className="glass">
              <input type="email" id="auth-email" name="email" placeholder="student@example.com" autoComplete="email" required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="auth-password">{isLogin ? 'Password' : 'Create a password'}</label>
            <div className="glass">
              <input
                type="password"
                id="auth-password"
                name="password"
                placeholder={isLogin ? 'Enter your password' : 'At least 8 characters'}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                minLength={isLogin ? undefined : 8}
                required
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block">{copy.submit}</button>
        </form>

        <p className="auth-footer animate-element animate-delay-400">
          {copy.prompt}{' '}
          <button type="button" className="text-button" onClick={switchMode}>
            {copy.switchLabel}
          </button>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
