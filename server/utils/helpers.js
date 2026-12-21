import jwt from 'jsonwebtoken'

export const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' })

export const authResponse = (user) => ({
  token: generateToken(user._id),
  user: {
    id: String(user._id),
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
  },
})

// Tags may come as an array or as "a, b, c" from a form.
export const parseTags = (tags) => {
  if (tags === undefined) return undefined
  const list = Array.isArray(tags) ? tags : String(tags).split(',')
  return [...new Set(list.map((t) => String(t).trim().toLowerCase()).filter(Boolean))]
}

export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Adds likedByCurrentUser and counts so the UI does not need extra requests.
export const withLikeState = (post, user) => {
  const obj = typeof post.toObject === 'function' ? post.toObject() : post
  const likes = obj.likes || []
  return {
    ...obj,
    likesCount: likes.length,
    commentsCount: (obj.comments || []).length,
    likedByCurrentUser: user ? likes.some((id) => String(id) === String(user._id)) : false,
  }
}

/** Trimmed string, or '' for anything that is not a string. */
export const str = (value) => (typeof value === 'string' ? value.trim() : '')
