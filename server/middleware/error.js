export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

// Express spots error handlers by their 4 arguments, so _next must stay.
export const errorHandler = (err, req, res, _next) => {
  let status = err.statusCode || 500
  let message = err.message || 'Server error'

  if (err.name === 'CastError') {
    status = 404
    message = 'Resource not found'
  } else if (err.name === 'ValidationError') {
    status = 400
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ')
  } else if (err.code === 11000) {
    status = 400
    message = `${Object.keys(err.keyValue).join(', ')} already exists`
  } else if (err.type === 'entity.parse.failed') {
    status = 400
    message = 'Invalid JSON body'
  } else if (err.type === 'entity.too.large') {
    status = 413
    message = 'Request body is too large'
  }

  // Log the real error, but never send internals to the client.
  if (status >= 500) {
    console.error(`[error] ${req.method} ${req.originalUrl}:`, err)
    message = 'Something went wrong on the server'
  }
  res.status(status).json({ message })
}
