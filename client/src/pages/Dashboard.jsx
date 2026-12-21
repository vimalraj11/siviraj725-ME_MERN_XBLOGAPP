import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Loader from '../components/Loader.jsx'
import TagList from '../components/TagList.jsx'
import { deletePost, fetchMyPosts } from '../services/api.js'
import { errorMessage, formatDate } from '../utils/helpers.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function Dashboard() {
  useDocumentTitle('My Posts')
  const navigate = useNavigate()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMyPosts()
      .then((data) => setPosts(data))
      .catch((err) => setError(errorMessage(err, 'Could not load your posts')))
      .finally(() => setLoading(false))
  }, [])

  const onDelete = (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return
    deletePost(post._id)
      .then(() => setPosts((p) => p.filter((x) => x._id !== post._id)))
      .catch((err) => setError(errorMessage(err)))
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>My Posts</h1>
        <Link to="/create" className="btn btn-primary">
          + Create Post
        </Link>
      </div>

      {error && <div className="alert">{error}</div>}
      {loading ? (
        <Loader text="Loading your posts..." />
      ) : posts.length === 0 ? (
        <div className="card empty">
          <h3>You have not written any posts yet</h3>
          <p className="muted">Share your first idea with the community.</p>
        </div>
      ) : (
        <ul className="dash-list">
          {posts.map((post) => (
            <li key={post._id} className="card dash-item">
              {post.image && <img src={post.image} alt="" className="dash-thumb" />}
              <div className="dash-info">
                <h3>{post.title}</h3>
                <p className="muted">
                  {formatDate(post.createdAt)} · ❤️ {post.likesCount} · 💬 {post.commentsCount}
                </p>
                <TagList tags={post.tags} />
              </div>
              <div className="actions">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(`/posts/${post._id}`)}>
                  View
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(`/edit/${post._id}`)}>
                  Edit
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(post)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
