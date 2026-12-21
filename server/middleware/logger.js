// One line per request: method, path, status and time taken.
export default function requestLogger(req, res, next) {
  const start = Date.now()
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`)
  })
  next()
}
