import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'
import { authResponse, str } from '../utils/helpers.js'

// POST /api/auth/register
export const register = async (req, res) => {
  const body = req.body || {}
  const name = str(body.name)
  const email = str(body.email).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''
  if (!name || !email || !password) throw new ApiError(400, 'Name, email and password are required')

  const exists = await User.findOne({ email })
  if (exists) throw new ApiError(400, 'User already exists with this email')

  // Role is never taken from the body, so nobody can sign up as admin.
  const user = await User.create({ name, email, password, avatar: str(body.avatar) })
  res.status(201).json(authResponse(user))
}

// POST /api/auth/login
export const login = async (req, res) => {
  const body = req.body || {}
  // Strings only: an object like { $gt: '' } must never reach the query.
  const email = str(body.email).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''
  if (!email || !password) throw new ApiError(400, 'Email and password are required')

  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password')
  }
  res.status(200).json(authResponse(user))
}

// POST /api/auth/google-login
// The client signs in with Firebase, then sends the Google profile here.
export const googleLogin = async (req, res) => {
  const body = req.body || {}
  const email = str(body.email).toLowerCase()
  if (!email) throw new ApiError(400, 'Email is required')

  let user = await User.findOne({ email })
  if (!user) {
    user = await User.create({
      name: str(body.name) || email.split('@')[0],
      email,
      avatar: str(body.avatar),
      provider: 'google',
    })
  }
  res.status(200).json(authResponse(user))
}
