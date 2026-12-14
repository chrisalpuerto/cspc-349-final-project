import { Navigate, Route, Routes, Outlet } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import EditEventPage from './pages/EditEventPage.jsx'
import EventPage from './pages/EventPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import { getSession } from './utils/api.js'
import './App.css'

// Protect calendar and event pages while leaving home and login public.
function ProtecetedRoute(){
  return getSession() ? <Outlet /> : <Navigate to = "/login" replace />
}

function App() {
  // Define the shared layout and the application's page routes.
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route element={<ProtecetedRoute />}>
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="event/:id" element={<EventPage />} />
          <Route path="event/:id/edit" element={<EditEventPage />} />
        </Route>  
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
