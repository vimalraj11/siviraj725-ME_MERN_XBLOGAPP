import mongoose from 'mongoose'

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    content: { type: String, required: [true, 'Content is required'] },
    image: { type: String, default: '' },
    tags: [{ type: String, trim: true, lowercase: true }],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  },
  { timestamps: true },
)

// Match the queries: newest-first lists, "my posts" and tag filters.
postSchema.index({ createdAt: -1 })
postSchema.index({ author: 1, createdAt: -1 })
postSchema.index({ tags: 1 })

export default mongoose.model('Post', postSchema)
