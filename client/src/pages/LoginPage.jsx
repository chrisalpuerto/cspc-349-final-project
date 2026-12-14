import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BrandMark from '../components/BrandMark.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { login, register } from '../utils/api.js'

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

// Handle both login and registration flows with one shared form.
function LoginPage() {
  const [mode, setMode] = useState('login')
  const [hasSwitched, setHasSwitched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()
  const isLogin = mode === 'login'
  const copy = modes[mode]

  usePageTitle(isLogin ? 'Login' : 'Register')

  // Validate credentials, call the API, and show the resulting state.
  const handleSubmit = async(event) => {
    event.preventDefault()

    if(loading) return

    setLoading(true)
    setError('')
    setSuccess('')

    try{

      const formData = new FormData(event.currentTarget)
      const username = formData.get('username')?.trim() || ''
      const password = formData.get('password')

      if(!username){
        throw new Error(isLogin ? 'Please enter your username or email.' : 'Please enter your username.')
      }

      if(isLogin){
        await login(username, password)

        navigate('/calendar', { replace: true })
      }

      else{
        const email = formData.get('email').trim() || ''
        if (!email) {
          throw new Error('Please enter your email.')
        }
        await register(username, email, password)
        setMode('login')
        setHasSwitched(true)
        setSuccess('Account created successfully. Please log in.')
      }
    }

    catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    }

    finally{
      setLoading(false)
    }
  }
  
  // Reset transient messages when switching between login and registration.
  const switchMode = () => {
    if (loading) return

    setError('')
    setSuccess('')
    setMode(isLogin ? 'register' : 'login')
    setHasSwitched(true)
  }
  // Stagger the form on first load; after a mode switch it enters right away.
  const formClass = hasSwitched ? 'auth-form animate-element' : 'auth-form animate-element animate-delay-300'

  // Render the animated authentication card and its conditional fields.
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="animate-element">
          <BrandMark large />
        </div>
        <h1 id="auth-heading" className="animate-element animate-delay-100">{copy.title}</h1>
        <p className="auth-subtitle animate-element animate-delay-200">{copy.subtitle}</p>

        <form key={mode} className={formClass} onSubmit={handleSubmit}>
          <div className = "field">
            <label htmlFor = "auth-username">{isLogin ? 'Username or email' : 'Username'}</label>

            <div className="glass">
              <input
                type = "text"
                id = "auth-username"
                name = "username"
                placeholder = {isLogin ? 'Enter your username or email' : 'Choose a username'}
                autoComplete="username"
                maxLength = {isLogin ? 254 : 32}
                required
              />
            </div>
          </div>

          {!isLogin && (<div className="field">
            <label htmlFor="auth-email">
              Email
            </label>
            <div className="glass">
              <input
                type="email"
                id="auth-email"
                name="email"
                placeholder="Enter your email address"
                autoComplete="email"
                maxLength={254}
                required
              />
            </div>
          </div>)}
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

          {error && (
            <p className = "auth-message auth-error" role = "alert">
              {error}
            </p>
          )}
          {success && (
            <p className = "auth-message auth-success" role = "status">
              {success}
            </p>
          )}
          <button
            type = "submit"
            className = "btn btn-primary btn-block"
            disabled = {loading}
          >
            {loading ? (isLogin ? 'Logging in...' : 'Creating account...') : copy.submit}
          </button>
        </form>

        <p className="auth-footer animate-element animate-delay-400">
          {copy.prompt}{' '}
          <button type="button" className="text-button" onClick={switchMode} disabled = {loading}>
            {copy.switchLabel}
          </button>
        </p>
      </section>
    </main>
  )
}

export default LoginPage
