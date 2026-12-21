import Post from '../models/Post.js'
import Comment from '../models/Comment.js'
import ApiError from '../utils/ApiError.js'
import { isOwnerOrAdmin } from '../middleware/role.js'

// POST /api/posts/:id/comments
export const addComment = async (req, res) => {
  const text = (req.body?.text || '').trim()
  if (!text) throw new ApiError(400, 'Comment text is required')

  const post = await Post.findById(req.params.id)
  if (!post) throw new ApiError(404, 'Post not found')

  const comment = await Comment.create({ text, post: post._id, author: req.user._id })
  await Post.findByIdAndUpdate(post._id, { $push: { comments: comment._id } })
  res.status(201).json(comment)
}

// GET /api/posts/:id/comments
export const getComments = async (req, res) => {
  const post = await Post.exists({ _id: req.params.id })
  if (!post) throw new ApiError(404, 'Post not found')

  const comments = await Comment.find({ post: req.params.id })
    .populate('author', 'name avatar')
    .sort({ createdAt: 1 })
  res.status(200).json(comments)
}

// DELETE /api/comments/:id (author or admin)
export const deleteComment = async (req, res) => {
  const comment = await Comment.findById(req.params.id)
  if (!comment) throw new ApiError(404, 'Comment not found')
  if (!isOwnerOrAdmin(req.user, comment.author)) {
    throw new ApiError(403, 'You can only delete your own comments')
  }

  await Post.findByIdAndUpdate(comment.post, { $pull: { comments: comment._id } })
  await comment.deleteOne()
  res.status(200).json({ message: 'Comment deleted successfully' })
}
