import Post from '../models/Post.js'
import Comment from '../models/Comment.js'
import ApiError from '../utils/ApiError.js'
import { isOwnerOrAdmin } from '../middleware/role.js'
import { escapeRegex, parseTags, str, withLikeState } from '../utils/helpers.js'

const findPost = async (id) => {
  const post = await Post.findById(id)
  if (!post) throw new ApiError(404, 'Post not found')
  return post
}

// GET /api/posts?search=react&tags=frontend,js
export const getPosts = async (req, res) => {
  const search = str(req.query.search)
  const { tags } = req.query
  const filter = {}

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i')
    filter.$or = [{ title: regex }, { content: regex }]
  }
  const tagList = parseTags(tags)
  if (tagList && tagList.length) filter.tags = { $in: tagList }

  const posts = await Post.find(filter).populate('author', 'name avatar').sort({ createdAt: -1 })
  res.status(200).json(posts.map((p) => withLikeState(p, req.user)))
}

// GET /api/posts/:id
export const getPostById = async (req, res) => {
  const post = await Post.findById(req.params.id).populate('author', 'name email avatar role')
  if (!post) throw new ApiError(404, 'Post not found')
  res.status(200).json(withLikeState(post, req.user))
}

// POST /api/posts
export const createPost = async (req, res) => {
  const { title, content, image, tags } = req.body || {}
  const post = await Post.create({
    title,
    content,
    image: image || '',
    tags: parseTags(tags) || [],
    author: req.user._id,
  })
  res.status(201).json(post)
}

// PUT /api/posts/:id (owner or admin)
export const updatePost = async (req, res) => {
  const post = await findPost(req.params.id)
  if (!isOwnerOrAdmin(req.user, post.author)) {
    throw new ApiError(403, 'You can only edit your own posts')
  }

  const { title, content, image, tags } = req.body || {}
  if (title !== undefined) post.title = title
  if (content !== undefined) post.content = content
  if (image !== undefined) post.image = image
  if (tags !== undefined) post.tags = parseTags(tags)

  await post.save()
  res.status(200).json(post)
}

// DELETE /api/posts/:id (owner or admin)
export const deletePost = async (req, res) => {
  const post = await findPost(req.params.id)
  if (!isOwnerOrAdmin(req.user, post.author)) {
    throw new ApiError(403, 'You can only delete your own posts')
  }
  await Comment.deleteMany({ post: post._id })
  await post.deleteOne()
  res.status(200).json({ message: 'Post deleted successfully' })
}

// POST /api/posts/:id/like (toggle)
export const toggleLike = async (req, res) => {
  const post = await findPost(req.params.id)
  const liked = post.likes.some((id) => String(id) === String(req.user._id))

  // $addToSet / $pull keep it safe when two requests arrive together.
  const updated = await Post.findByIdAndUpdate(
    post._id,
    liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } },
    { returnDocument: 'after' },
  )

  res.status(200).json({
    message: liked ? 'Post unliked' : 'Post liked',
    totalLikes: updated.likes.length,
    likedByCurrentUser: !liked,
    likes: updated.likes,
  })
}
