import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import GoogleButton from '../components/GoogleButton.jsx'
import ImagePicker from '../components/ImagePicker.jsx'
import { isUploadConfigured } from '../services/upload.js'
import { errorMessage } from '../utils/helpers.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function Signup() {
  useDocumentTitle('Signup')
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', avatar: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = (e) => {
    e.preventDefault()
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    setLoading(true)
    setError('')
    register(form)
      .then(() => navigate('/', { replace: true }))
      .catch((err) => setError(errorMessage(err, 'Signup failed')))
      .finally(() => setLoading(false))
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={onSubmit}>
        <h1>Create an account</h1>
        <p className="muted">Join Blog App and start sharing your ideas.</p>

        {error && <div className="alert">{error}</div>}

        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" placeholder="Your name" value={form.name} onChange={onChange} required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={onChange} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" placeholder="At least 6 characters" value={form.password} onChange={onChange} required />
        </div>
        {isUploadConfigured && (
          <ImagePicker
            label="Avatar"
            name="avatar"
            round
            value={form.avatar}
            onChange={(url) => setForm((f) => ({ ...f, avatar: url }))}
            onUploading={setUploading}
          />
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={loading || uploading}>
          {loading ? 'Creating account...' : 'Signup'}
        </button>

        <div className="divider">or</div>
        <GoogleButton label="Sign Up with Google" onError={setError} />

        <p className="muted center">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  )
}
