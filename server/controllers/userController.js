import User from '../models/User.js'
import Post from '../models/Post.js'
import ApiError from '../utils/ApiError.js'
import { withLikeState } from '../utils/helpers.js'

const withPostCount = async (user) => ({
  ...user.toObject(),
  postCount: await Post.countDocuments({ author: user._id }),
})

// GET /api/users/me
export const getMe = async (req, res) => {
  res.status(200).json(await withPostCount(req.user))
}

// PUT /api/users/me
export const updateMe = async (req, res) => {
  const { name, avatar } = req.body || {}
  if (name !== undefined) {
    if (!String(name).trim()) throw new ApiError(400, 'Name cannot be empty')
    req.user.name = name
  }
  if (avatar !== undefined) req.user.avatar = avatar
  await req.user.save()
  res.status(200).json(await withPostCount(req.user))
}

// GET /api/users/me/posts
export const getMyPosts = async (req, res) => {
  const posts = await Post.find({ author: req.user._id })
    .populate('author', 'name avatar')
    .sort({ createdAt: -1 })
  res.status(200).json(posts.map((p) => withLikeState(p, req.user)))
}

// GET /api/users/:id
export const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new ApiError(404, 'User not found')
  res.status(200).json(await withPostCount(user))
}

// GET /api/users (admin)
export const getAllUsers = async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 })
  res.status(200).json(users)
}
