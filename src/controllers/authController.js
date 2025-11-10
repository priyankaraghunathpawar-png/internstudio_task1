import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const buildToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured')
  }
  const payload = { sub: userId }
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' })
}

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(409).json({ message: 'Email already in use' })
    }

    const user = await User.create({ name, email, password })
    const token = buildToken(user._id)

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Registration error:', error.name, error.message)
    // eslint-disable-next-line no-console
    if (error.errors) console.error('Validation errors:', error.errors)
    next(error)
  }
}

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const token = buildToken(user._id)

    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    })
  } catch (error) {
    next(error)
  }
}

export const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password')
    res.status(200).json({ user })
  } catch (error) {
    next(error)
  }
}

