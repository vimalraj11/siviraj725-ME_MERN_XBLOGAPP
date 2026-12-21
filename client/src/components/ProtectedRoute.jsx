import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute({ role }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) {
    return (
      <div className="card empty">
        <h2>Access denied</h2>
        <p className="muted">You need admin rights to view this page.</p>
      </div>
    )
  }
  return <Outlet />
}
