import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import ImagePicker from '../components/ImagePicker.jsx'
import Loader from '../components/Loader.jsx'
import { fetchMe, updateMe } from '../services/api.js'
import { isUploadConfigured } from '../services/upload.js'
import { avatarOf, errorMessage, formatDate } from '../utils/helpers.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function Profile() {
  useDocumentTitle('Profile')
  const { updateUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', avatar: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetchMe()
      .then((data) => {
        setProfile(data)
        setForm({ name: data.name, avatar: data.avatar || '' })
      })
      .catch((err) => setError(errorMessage(err, 'Could not load profile')))
  }, [])

  const onSubmit = (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    updateMe(form)
      .then((data) => {
        setProfile(data)
        updateUser(data)
        setEditing(false)
        setSuccess('Profile updated')
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setSaving(false))
  }

  if (!profile) return error ? <div className="alert">{error}</div> : <Loader text="Loading profile..." />

  return (
    <div className="page narrow">
      <div className="card profile-card">
        <img className="profile-avatar" src={avatarOf(profile)} alt={profile.name} />
        <h1>{profile.name}</h1>
        <p className="muted">{profile.email}</p>
        <span className={`badge ${profile.role === 'admin' ? 'badge-admin' : ''}`}>{profile.role}</span>
        <div className="profile-stats">
          <p>Total Posts: {profile.postCount}</p>
          <p className="muted">Joined {formatDate(profile.createdAt)}</p>
        </div>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert">{error}</div>}

        {editing ? (
          <form className="profile-form" onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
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
            <div className="actions">
              <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <button type="button" className="btn btn-outline" onClick={() => setEditing(true)}>
            Edit Profile
          </button>
        )}
      </div>
    </div>
  )
}
