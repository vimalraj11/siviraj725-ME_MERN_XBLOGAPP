import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import ImagePicker from '../components/ImagePicker.jsx'
import Loader from '../components/Loader.jsx'
import { createPost, fetchPost, updatePost } from '../services/api.js'
import { errorMessage, toTags } from '../utils/helpers.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

const EMPTY = { title: '', content: '', tags: '', image: '' }

// One form for both /create and /edit/:id.
export default function PostForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  useDocumentTitle(isEdit ? 'Edit Post' : 'Create Post')
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEdit) return setForm(EMPTY)
    setLoading(true)
    fetchPost(id)
      .then((post) => {
        if (!isAdmin && String(post.author?._id) !== String(user.id)) {
          setError('You can only edit your own posts')
        }
        setForm({
          title: post.title,
          content: post.content,
          tags: (post.tags || []).join(', '),
          image: post.image || '',
        })
      })
      .catch((err) => setError(errorMessage(err, 'Could not load post')))
      .finally(() => setLoading(false))
  }, [id, isEdit, isAdmin, user.id])

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return setError('Title and content are required')
    setSaving(true)
    setError('')
    const body = { ...form, tags: toTags(form.tags) }
    const req = isEdit ? updatePost(id, body) : createPost(body)
    req
      .then((post) => navigate(isEdit ? `/posts/${post._id}` : '/dashboard'))
      .catch((err) => setError(errorMessage(err, 'Could not save post')))
      .finally(() => setSaving(false))
  }

  if (loading) return <Loader text="Loading post..." />

  return (
    <div className="page narrow">
      <form className="card form-card" onSubmit={onSubmit}>
        <h1>{isEdit ? 'Edit Post' : 'Create Post'}</h1>

        {error && <div className="alert">{error}</div>}

        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" placeholder="Post title" value={form.title} onChange={onChange} required />
        </div>
        <div className="field">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            name="content"
            rows={10}
            placeholder="Write your post..."
            value={form.content}
            onChange={onChange}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="tags">Tags</label>
          <input id="tags" name="tags" placeholder="react, javascript, web" value={form.tags} onChange={onChange} />
          <small className="muted">Separate tags with commas.</small>
        </div>
        <ImagePicker
          label="Image"
          name="image"
          value={form.image}
          onChange={(url) => setForm((f) => ({ ...f, image: url }))}
          onUploading={setUploading}
        />

        <div className="actions">
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
            {saving ? 'Saving...' : isEdit ? 'Update Post' : 'Create Post'}
          </button>
        </div>
      </form>
    </div>
  )
}
