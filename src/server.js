import dotenv from 'dotenv'
import mongoose from 'mongoose'
import app from './app.js'

dotenv.config()

const PORT = process.env.PORT || 4000
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/todo_app'

// Check for JWT_SECRET
if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'change_this_secret') {
  // eslint-disable-next-line no-console
  console.warn('⚠️  WARNING: JWT_SECRET is not set or is using default value. Update it in .env file for security.')
}

// MongoDB connection options
const mongooseOptions = {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000
}

mongoose.connect(MONGODB_URI, mongooseOptions)
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('✅ Connected to MongoDB')
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`✅ Server listening on port ${PORT}`)
      // eslint-disable-next-line no-console
      console.log(`🌐 Open http://localhost:${PORT} in your browser`)
    })
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error('❌ Failed to connect to MongoDB:', error.message)
    // eslint-disable-next-line no-console
    console.error('Make sure MongoDB is running and the connection string is correct.')
    // eslint-disable-next-line no-console
    if (MONGODB_URI.includes('@')) {
      // eslint-disable-next-line no-console
      console.error('⚠️  Note: If your password contains special characters (@, #, etc.), they need to be URL encoded.')
      // eslint-disable-next-line no-console
      console.error('   Example: @ should be %40')
    }
    process.exit(1)
  })

