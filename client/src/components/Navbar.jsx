import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { avatarOf } from '../utils/helpers.js'

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const close = () => setOpen(false)

  const links = user
    ? [
        { to: '/', label: 'Home' },
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/profile', label: 'Profile' },
        ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
      ]
    : [
        { to: '/', label: 'Home' },
        { to: '/login', label: 'Login' },
        { to: '/signup', label: 'Signup' },
      ]

  const onLogout = () => {
    close()
    logout()
    navigate('/')
  }

  return (
    <header className="header">
      <nav className="navbar container">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z" />
            </svg>
          </span>
          Blog App
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`nav-links ${open ? 'open' : ''}`}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={close}
            >
              {l.label}
            </NavLink>
          ))}
          {user && (
            <>
              <img className="nav-avatar" src={avatarOf(user)} alt="" />
              {/* type="button": forms on the page must have only one submit button */}
              <button type="button" className="btn btn-outline btn-sm" onClick={onLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
