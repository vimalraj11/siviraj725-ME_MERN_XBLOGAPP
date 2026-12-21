import { Router } from 'express'
import { optionalAuth, protect } from '../middleware/auth.js'
import {
  createPost,
  deletePost,
  getPostById,
  getPosts,
  toggleLike,
  updatePost,
} from '../controllers/postController.js'
import { addComment, getComments } from '../controllers/commentController.js'

const router = Router()

router.route('/').get(optionalAuth, getPosts).post(protect, createPost)
router
  .route('/:id')
  .get(optionalAuth, getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost)
router.post('/:id/like', protect, toggleLike)
router.route('/:id/comments').get(getComments).post(protect, addComment)

export default router
