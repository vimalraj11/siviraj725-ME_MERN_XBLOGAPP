import ApiError from '../utils/ApiError.js'

export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Access denied'))
    }
    next()
  }

export const isOwnerOrAdmin = (user, ownerId) =>
  user.role === 'admin' || String(ownerId) === String(user._id)
