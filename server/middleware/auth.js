import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'

const readToken = (req) => {
  const header = req.headers.authorization || ''
  return header.startsWith('Bearer ') ? header.slice(7) : null
}

const findUser = async (token) => {
  const { id } = jwt.verify(token, process.env.JWT_SECRET)
  return User.findById(id)
}

// Blocks the request unless a valid token is sent.
export const protect = async (req, res, next) => {
  const token = readToken(req)
  if (!token) return next(new ApiError(401, 'Not authorized, no token'))
  try {
    req.user = await findUser(token)
  } catch {
    return next(new ApiError(401, 'Not authorized, token failed'))
  }
  if (!req.user) return next(new ApiError(401, 'User no longer exists'))
  next()
}

// Public routes still need the user (if any) for likedByCurrentUser.
export const optionalAuth = async (req, res, next) => {
  const token = readToken(req)
  if (token) {
    try {
      req.user = await findUser(token)
    } catch {
      req.user = null
    }
  }
  next()
}
