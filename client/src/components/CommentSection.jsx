import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { addComment, deleteComment, fetchComments } from '../services/api.js'
import { avatarOf, errorMessage, formatDate } from '../utils/helpers.js'

export default function CommentSection({ postId, onCountChange }) {
  const { user, isAdmin } = useAuth()
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    fetchComments(postId)
      .then((data) => setComments(data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [postId])

  useEffect(() => {
    onCountChange?.(comments.length)
  }, [comments.length, onCountChange])

  const onSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setSaving(true)
    setError('')
    addComment(postId, text.trim())
      // The create response has only the author id, so attach the current user.
      .then((data) => setComments((c) => [...c, { ...data, author: user }]))
      .then(() => setText(''))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setSaving(false))
  }

  const onDelete = (id) => {
    if (!window.confirm('Delete this comment?')) return
    deleteComment(id)
      .then(() => setComments((c) => c.filter((x) => x._id !== id)))
      .catch((err) => setError(errorMessage(err)))
  }

  const canDelete = (c) => user && (isAdmin || String(c.author?._id || c.author?.id) === String(user.id))

  return (
    <section className="card comments">
      <h2>Comments ({comments.length})</h2>

      {user ? (
        <form className="comment-form" onSubmit={onSubmit}>
          <textarea
            name="text"
            placeholder="Write a comment..."
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={saving || !text.trim()}>
            {saving ? 'Posting...' : 'Add Comment'}
          </button>
        </form>
      ) : (
        <p className="muted">
          <Link to="/login">Login</Link> to add a comment.
        </p>
      )}

      {error && <div className="alert">{error}</div>}
      {loading ? (
        <p className="muted">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="muted">No comments yet.</p>
      ) : (
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c._id} className="comment">
              <img src={avatarOf(c.author)} alt="" />
              <div className="comment-body">
                <div className="comment-head">
                  <strong>{c.author?.name || 'User'}</strong>
                  <span className="muted">{formatDate(c.createdAt)}</span>
                </div>
                <p>{c.text}</p>
              </div>
              {canDelete(c) && (
                <button type="button" className="btn-link danger" onClick={() => onDelete(c._id)}>
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
