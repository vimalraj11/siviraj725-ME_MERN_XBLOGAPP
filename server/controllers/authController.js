import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'
import { authResponse } from '../utils/helpers.js'

// POST /api/auth/register
export const register = async (req, res) => {
  const { name, email, password, avatar } = req.body || {}
  if (!name || !email || !password) throw new ApiError(400, 'Name, email and password are required')

  const exists = await User.findOne({ email: email.toLowerCase() })
  if (exists) throw new ApiError(400, 'User already exists with this email')

  // Role is never taken from the body, so nobody can sign up as admin.
  const user = await User.create({ name, email, password, avatar: avatar || '' })
  res.status(201).json(authResponse(user))
}

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) throw new ApiError(400, 'Email and password are required')

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password')
  }
  res.status(200).json(authResponse(user))
}

// POST /api/auth/google-login
// The client signs in with Firebase, then sends the Google profile here.
export const googleLogin = async (req, res) => {
  const { name, email, avatar } = req.body || {}
  if (!email) throw new ApiError(400, 'Email is required')

  let user = await User.findOne({ email: email.toLowerCase() })
  if (!user) {
    user = await User.create({
      name: name || email.split('@')[0],
      email,
      avatar: avatar || '',
      provider: 'google',
    })
  }
  res.status(200).json(authResponse(user))
}
