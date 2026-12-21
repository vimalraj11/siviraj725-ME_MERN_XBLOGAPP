import axios from 'axios'
import { API_URL, TOKEN_KEY } from '../utils/constants.js'

const api = axios.create({ baseURL: `${API_URL}/api` })

// Send the JWT with every request once the user is logged in.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const data = (req) => req.then((res) => res.data)

// Auth
export const registerUser = (body) => data(api.post('/auth/register', body))
export const loginUser = (body) => data(api.post('/auth/login', body))
export const googleLoginUser = (body) => data(api.post('/auth/google-login', body))

// Users
export const fetchMe = () => data(api.get('/users/me'))
export const updateMe = (body) => data(api.put('/users/me', body))
export const fetchMyPosts = () => data(api.get('/users/me/posts'))
export const fetchUser = (id) => data(api.get(`/users/${id}`))
export const fetchUsers = () => data(api.get('/users'))

// Posts
export const fetchPosts = (params) => data(api.get('/posts', { params }))
export const fetchPost = (id) => data(api.get(`/posts/${id}`))
export const createPost = (body) => data(api.post('/posts', body))
export const updatePost = (id, body) => data(api.put(`/posts/${id}`, body))
export const deletePost = (id) => data(api.delete(`/posts/${id}`))
export const toggleLike = (id) => data(api.post(`/posts/${id}/like`))

// Comments
export const fetchComments = (postId) => data(api.get(`/posts/${postId}/comments`))
export const addComment = (postId, text) => data(api.post(`/posts/${postId}/comments`, { text }))
export const deleteComment = (id) => data(api.delete(`/comments/${id}`))
