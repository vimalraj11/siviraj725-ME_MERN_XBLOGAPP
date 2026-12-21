import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Loader from '../components/Loader.jsx'
import { deletePost, fetchPosts, fetchUsers } from '../services/api.js'
import { errorMessage, formatDate } from '../utils/helpers.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function Admin() {
  useDocumentTitle('Admin Dashboard')
  const [posts, setPosts] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchPosts(), fetchUsers()])
      .then(([p, u]) => {
        setPosts(p)
        setUsers(u)
      })
      .catch((err) => setError(errorMessage(err, 'Could not load admin data')))
      .finally(() => setLoading(false))
  }, [])

  const onDelete = (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return
    deletePost(post._id)
      .then(() => setPosts((p) => p.filter((x) => x._id !== post._id)))
      .catch((err) => setError(errorMessage(err)))
  }

  if (loading) return <Loader text="Loading admin dashboard..." />

  const totalLikes = posts.reduce((sum, p) => sum + (p.likesCount || 0), 0)
  const totalComments = posts.reduce((sum, p) => sum + (p.commentsCount || 0), 0)

  return (
    <div className="page">
      <div className="page-head">
        <h1>Admin Dashboard</h1>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="stats">
        <div className="card stat">
          <span className="muted">Total Posts</span>
          <strong>{posts.length}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Total Users</span>
          <strong>{users.length}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Total Likes</span>
          <strong>{totalLikes}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Total Comments</span>
          <strong>{totalComments}</strong>
        </div>
      </div>

      <h2 className="section-title">All Posts</h2>
      {posts.length === 0 ? (
        <div className="card empty">
          <p className="muted">No posts yet.</p>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Created</th>
                <th>Likes</th>
                <th>Comments</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post._id}>
                  <td>
                    <Link to={`/posts/${post._id}`}>{post.title}</Link>
                  </td>
                  <td>{post.author?.name || 'Unknown'}</td>
                  <td>{formatDate(post.createdAt)}</td>
                  <td>{post.likesCount}</td>
                  <td>{post.commentsCount}</td>
                  <td className="actions">
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(post)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
