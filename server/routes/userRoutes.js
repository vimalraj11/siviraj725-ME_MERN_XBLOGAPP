import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { authorize } from '../middleware/role.js'
import {
  getAllUsers,
  getMe,
  getMyPosts,
  getUserById,
  updateMe,
} from '../controllers/userController.js'

const router = Router()

// /me routes come first so "me" is not read as an :id.
router.get('/me', protect, getMe)
router.put('/me', protect, updateMe)
router.get('/me/posts', protect, getMyPosts)
router.get('/', protect, authorize('admin'), getAllUsers)
router.get('/:id', getUserById)

export default router
