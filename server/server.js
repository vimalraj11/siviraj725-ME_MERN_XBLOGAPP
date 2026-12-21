import 'dotenv/config'
import './config/env.js'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import postRoutes from './routes/postRoutes.js'
import commentRoutes from './routes/commentRoutes.js'
import requestLogger from './middleware/logger.js'
import { errorHandler, notFound } from './middleware/error.js'

const app = express()
const PORT = process.env.PORT || 5000

// Render sits behind a proxy; needed for correct client IPs in the rate limiter.
app.set('trust proxy', 1)

// CLIENT_URL can list several origins: "http://localhost:3000,https://x.vercel.app"
const origins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

app.use(helmet())
app.use(cors({ origin: origins.length ? origins : true }))
app.use(express.json({ limit: '1mb' }))
app.use(requestLogger)

// Slows down password guessing without getting in the way of normal use.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts, please try again in a few minutes' },
})

app.get('/', (req, res) => res.json({ message: 'Blog App API is running' }))
app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/comments', commentRoutes)

app.use(notFound)
app.use(errorHandler)

connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((err) => {
    console.error(`Failed to start: ${err.message}`)
    process.exit(1)
  })
