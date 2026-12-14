import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import ThemeProvider from '../context/ThemeProvider.jsx'

// Provides a shared layout for the application's pages.
function Layout() {
  // render the shared theme, navigation, and nested page outlet.
  return (
    <ThemeProvider>
      <Header />
      <Outlet />
    </ThemeProvider>
  )
}

export default Layout
