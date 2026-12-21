import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import PostCard from '../components/PostCard.jsx'
import Loader from '../components/Loader.jsx'
import useDebounce from '../hooks/useDebounce.js'
import { deletePost, fetchPosts } from '../services/api.js'
import { errorMessage, toTags } from '../utils/helpers.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function Home() {
  useDocumentTitle('Explore Posts')
  const { isAdmin } = useAuth()
  const [posts, setPosts] = useState([])
  const [search, setSearch] = useState('')
  const [tags, setTags] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const debouncedSearch = useDebounce(search)
  const debouncedTags = useDebounce(tags)

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError('')
    const params = {}
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
    if (toTags(debouncedTags).length) params.tags = toTags(debouncedTags).join(',')

    fetchPosts(params)
      .then((data) => !ignore && setPosts(data))
      .catch((err) => !ignore && setError(errorMessage(err, 'Could not load posts')))
      .finally(() => !ignore && setLoading(false))
    return () => {
      ignore = true
    }
  }, [debouncedSearch, debouncedTags])

  const onDelete = (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return
    deletePost(post._id)
      .then(() => setPosts((p) => p.filter((x) => x._id !== post._id)))
      .catch((err) => setError(errorMessage(err)))
  }

  return (
    <div className="page">
      <section className="hero">
        <h1>Explore Posts</h1>
        <p className="muted">Read stories, tutorials and ideas from the community.</p>
        <div className="filters">
          <input
            name="search"
            aria-label="Search posts"
            placeholder="Search by keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <input
            name="tags"
            aria-label="Filter by tags"
            placeholder="Filter by tags (comma-separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
          {(search || tags) && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearch('')
                setTags('')
              }}
            >
              Clear
            </button>
          )}
        </div>
      </section>

      {error && <div className="alert">{error}</div>}
      {loading ? (
        <Loader text="Loading posts..." />
      ) : posts.length === 0 ? (
        <div className="card empty">
          <h3>No posts found</h3>
          <p className="muted">Try a different keyword or tag.</p>
        </div>
      ) : (
        <div className="grid">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onTagClick={(t) => setTags(t)}
              onDelete={isAdmin ? onDelete : undefined}
            />
          ))}
        </div>
      )}
    </div>
  )
}
