import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import postRoutes from './routes/postRoutes.js'
import commentRoutes from './routes/commentRoutes.js'
import { errorHandler, notFound } from './middleware/error.js'

const app = express()
const PORT = process.env.PORT || 5000

// CLIENT_URL can list several origins: "http://localhost:3000,https://x.vercel.app"
const origins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)
app.use(cors({ origin: origins.length ? origins : true }))
app.use(express.json({ limit: '1mb' }))

app.get('/', (req, res) => res.json({ message: 'Blog App API is running' }))
app.use('/api/auth', authRoutes)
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
