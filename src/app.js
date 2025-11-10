import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import path from 'path'
import { fileURLToPath } from 'url'

import authRoutes from './routes/authRoutes.js'
import taskRoutes from './routes/taskRoutes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

app.use(cors())
app.use(express.json())
app.use(cookieParser())
app.use(morgan('dev'))

app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)

const publicDir = path.join(__dirname, '..', 'public')
app.use(express.static(publicDir))

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error('Error details:', {
    name: error.name,
    message: error.message,
    code: error.code,
    stack: error.stack
  })

  // Handle Mongoose validation errors
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map(err => err.message).join(', ')
    return res.status(400).json({
      message: messages || 'Validation error'
    })
  }

  // Handle Mongoose duplicate key errors
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0]
    return res.status(409).json({
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`
    })
  }

  // Handle Mongoose connection errors
  if (error.name === 'MongoServerError' || error.name === 'MongoNetworkError') {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error:', error.message)
    return res.status(503).json({
      message: 'Database connection error. Please try again later.'
    })
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      message: 'Invalid token'
    })
  }

  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Token expired'
    })
  }

  // Default error response
  res.status(error.status || 500).json({
    message: error.message || 'Internal server error'
  })
})

export default app

