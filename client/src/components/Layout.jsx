import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import '../App.css'

export default function Layout() {
  const [theme, setTheme] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('kd_theme')
    if (saved === 'dark' || saved === 'light') {
      setTheme(saved)
      document.documentElement.setAttribute('data-theme', saved)
      return
    }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    const initial = prefersDark ? 'dark' : 'light'
    setTheme(initial)
    document.documentElement.setAttribute('data-theme', initial)
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('kd_theme', next)
    document.documentElement.setAttribute('data-theme', next)
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">KonsultaDentist</div>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Dashboard</NavLink>
          <NavLink to="/bookings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Booking Order</NavLink>
          <NavLink to="/appointments" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Janji Temu</NavLink>
          <NavLink to="/services" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Layanan</NavLink>
          <NavLink to="/doctors" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Dokter</NavLink>
        </nav>
        <button onClick={toggleTheme} className="theme-toggle">Mode: {theme === 'dark' ? 'Dark' : 'Light'}</button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}