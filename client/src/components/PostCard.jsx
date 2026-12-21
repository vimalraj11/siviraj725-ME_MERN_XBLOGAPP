import { Link } from 'react-router-dom'
import TagList from './TagList.jsx'
import { avatarOf, excerpt, formatDate } from '../utils/helpers.js'

export default function PostCard({ post, onTagClick, onDelete }) {
  return (
    <article className="card post-card">
      {post.image && (
        <Link to={`/posts/${post._id}`} className="post-card-image">
          <img src={post.image} alt={post.title} loading="lazy" />
        </Link>
      )}
      <div className="post-card-body">
        <h3 className="post-card-title">
          <Link to={`/posts/${post._id}`}>{post.title}</Link>
        </h3>
        <div className="author">
          <img src={avatarOf(post.author)} alt="" />
          <span>{post.author?.name || 'Unknown'}</span>
          <span className="muted">· {formatDate(post.createdAt)}</span>
        </div>
        <p className="post-card-text">{excerpt(post.content)}</p>
        <TagList tags={post.tags} onSelect={onTagClick} />
        <div className="post-card-footer">
          <span className="muted">
            {post.likedByCurrentUser ? '❤️' : '🤍'} {post.likesCount ?? post.likes?.length ?? 0}
            {'  '}💬 {post.commentsCount ?? post.comments?.length ?? 0}
          </span>
          <div className="actions">
            {onDelete && (
              <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(post)}>
                Delete
              </button>
            )}
            <Link to={`/posts/${post._id}`} className="btn btn-outline btn-sm">
              Read More
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
