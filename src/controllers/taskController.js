import Task from '../models/Task.js'

export const getTasks = async (req, res, next) => {
  try {
    const { category, priority, status } = req.query

    const query = { user: req.userId }

    if (category) query.category = category
    if (priority) query.priority = priority
    if (status === 'completed') query.completed = true
    if (status === 'pending') query.completed = false

    const tasks = await Task.find(query).sort({ dueDate: 1, createdAt: -1 })
    res.status(200).json({ tasks })
  } catch (error) {
    next(error)
  }
}

export const createTask = async (req, res, next) => {
  try {
    const { title, description, category, priority, dueDate } = req.body

    if (!title) {
      return res.status(400).json({ message: 'Title is required' })
    }

    const task = await Task.create({
      title,
      description,
      category: category || 'General',
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : undefined,
      user: req.userId
    })
    res.status(201).json({ task })
  } catch (error) {
    next(error)
  }
}

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params
    const updates = req.body

    if (updates.dueDate === '') {
      updates.dueDate = undefined
    }

    const task = await Task.findOneAndUpdate(
      { _id: id, user: req.userId },
      updates,
      { new: true }
    )

    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    res.status(200).json({ task })
  } catch (error) {
    next(error)
  }
}

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params
    const task = await Task.findOneAndDelete({ _id: id, user: req.userId })

    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    res.status(204).send()
  } catch (error) {
    next(error)
  }
}

