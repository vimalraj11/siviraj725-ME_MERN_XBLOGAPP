import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import CommentSection from '../components/CommentSection.jsx'
import Loader from '../components/Loader.jsx'
import TagList from '../components/TagList.jsx'
import { deletePost, fetchPost, toggleLike } from '../services/api.js'
import { avatarOf, errorMessage, formatDate } from '../utils/helpers.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function PostDetails() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [error, setError] = useState('')
  const [liking, setLiking] = useState(false)
  useDocumentTitle(post?.title || 'Post')

  useEffect(() => {
    setPost(null)
    setError('')
    fetchPost(id)
      .then((data) => setPost(data))
      .catch((err) => setError(errorMessage(err, 'Post not found')))
  }, [id])

  const onCommentCount = useCallback(
    (count) => setPost((p) => (p ? { ...p, commentsCount: count } : p)),
    [],
  )

  const onLike = () => {
    if (!user) return navigate('/login', { state: { from: `/posts/${id}` } })
    setLiking(true)
    toggleLike(id)
      .then((data) =>
        setPost((p) => ({ ...p, likesCount: data.totalLikes, likedByCurrentUser: data.likedByCurrentUser })),
      )
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLiking(false))
  }

  const onDelete = () => {
    if (!window.confirm('Delete this post?')) return
    deletePost(id)
      .then(() => navigate(isAdmin ? '/' : '/dashboard'))
      .catch((err) => setError(errorMessage(err)))
  }

  if (!post) return error ? <div className="alert">{error}</div> : <Loader text="Loading post..." />

  const canManage = user && (isAdmin || String(post.author?._id) === String(user.id))

  return (
    <div className="page narrow">
      <article className="card post-detail">
        {post.image && <img className="post-detail-image" src={post.image} alt={post.title} />}
        <div className="post-detail-body">
          <h1>{post.title}</h1>
          <div className="author">
            <img src={avatarOf(post.author)} alt="" />
            <span>{post.author?.name || 'Unknown'}</span>
            <span className="muted">· {formatDate(post.createdAt)}</span>
          </div>
          <TagList tags={post.tags} />
          <div className="post-content">{post.content}</div>

          {error && <div className="alert">{error}</div>}

          <div className="post-detail-footer">
            <button
              type="button"
              className={`btn ${post.likedByCurrentUser ? 'btn-primary' : 'btn-outline'}`}
              onClick={onLike}
              disabled={liking}
            >
              {post.likedByCurrentUser ? '❤️ Liked' : '🤍 Like'} ({post.likesCount})
            </button>
            {canManage && (
              <div className="actions">
                <Link to={`/edit/${post._id}`} className="btn btn-outline">
                  Edit
                </Link>
                <button type="button" className="btn btn-danger" onClick={onDelete}>
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </article>

      <CommentSection postId={id} onCountChange={onCommentCount} />
    </div>
  )
}
