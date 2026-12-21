import { DEFAULT_AVATAR } from './constants.js'

export const avatarOf = (user) =>
  user?.avatar || `${DEFAULT_AVATAR}${encodeURIComponent(user?.name || 'User')}`

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

export const excerpt = (text = '', max = 140) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}...` : text

export const toTags = (text = '') =>
  text
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

/** Reads the backend's { message } from an axios error. */
export const errorMessage = (err, fallback = 'Something went wrong') =>
  err?.response?.data?.message || err?.message || fallback
