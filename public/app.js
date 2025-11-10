const state = {
  token: localStorage.getItem('focusflow_token') || '',
  tasks: [],
  filters: {
    category: '',
    priority: '',
    status: ''
  }
}

const elements = {
  authSection: document.getElementById('auth-section'),
  dashboard: document.getElementById('dashboard'),
  tabs: document.querySelectorAll('.tab'),
  forms: {
    login: document.getElementById('login-form'),
    register: document.getElementById('register-form'),
    task: document.getElementById('task-form')
  },
  inputs: {
    loginEmail: document.getElementById('login-email'),
    loginPassword: document.getElementById('login-password'),
    registerName: document.getElementById('register-name'),
    registerEmail: document.getElementById('register-email'),
    registerPassword: document.getElementById('register-password'),
    taskId: document.getElementById('task-id'),
    taskTitle: document.getElementById('task-title'),
    taskDescription: document.getElementById('task-description'),
    taskCategory: document.getElementById('task-category'),
    taskPriority: document.getElementById('task-priority'),
    taskDueDate: document.getElementById('task-due-date')
  },
  taskSubmitBtn: document.getElementById('task-submit-btn'),
  taskCancelBtn: document.getElementById('task-cancel-btn'),
  taskList: document.getElementById('task-list'),
  emptyState: document.getElementById('empty-state'),
  filters: {
    category: document.getElementById('filter-category'),
    priority: document.getElementById('filter-priority'),
    status: document.getElementById('filter-status')
  },
  toast: document.getElementById('toast'),
  userInfo: document.getElementById('user-info'),
  userName: document.getElementById('user-name'),
  logoutBtn: document.getElementById('logout-btn')
}

const apiFetch = async (endpoint, options = {}) => {
  const headers = options.headers || {}
  headers['Content-Type'] = 'application/json'

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`
  }

  try {
    const response = await fetch(endpoint, { ...options, headers })

    if (response.status === 401) {
      handleLogout(true)
      throw new Error('Session expired. Please log in again.')
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed.' }))
      throw new Error(error.message || 'Request failed.')
    }

    if (response.status === 204) return null

    return response.json()
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Unable to connect to server. Please make sure the server is running.')
    }
    throw error
  }
}

const showToast = (message, tone = 'info') => {
  elements.toast.textContent = message
  elements.toast.dataset.tone = tone
  elements.toast.classList.add('show')
  elements.toast.classList.remove('hidden')

  window.setTimeout(() => {
    elements.toast.classList.remove('show')
    window.setTimeout(() => {
      elements.toast.classList.add('hidden')
    }, 200)
  }, 2600)
}

const setToken = (token) => {
  state.token = token
  if (token) {
    localStorage.setItem('focusflow_token', token)
  } else {
    localStorage.removeItem('focusflow_token')
  }
}

const toggleAuthView = (tabName) => {
  elements.tabs.forEach(tab => tab.classList.toggle('active', tab.dataset.tab === tabName))
  elements.forms.login.classList.toggle('active', tabName === 'login')
  elements.forms.register.classList.toggle('active', tabName === 'register')
}

const toggleDashboard = (show) => {
  elements.dashboard.classList.toggle('hidden', !show)
  elements.authSection.classList.toggle('hidden', show)
  elements.userInfo.classList.toggle('hidden', !show)
}

const populateCategories = () => {
  const categories = Array.from(
    new Set(state.tasks.filter(task => task.category).map(task => task.category))
  ).sort()

  const select = elements.filters.category
  select.innerHTML = '<option value="">All categories</option>'
  categories.forEach(category => {
    const option = document.createElement('option')
    option.value = category
    option.textContent = category
    select.append(option)
  })

  if (state.filters.category) {
    const match = categories.find(category => category === state.filters.category)
    select.value = match || ''
  }
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const renderTasks = () => {
  elements.taskList.innerHTML = ''

  if (!state.tasks.length) {
    elements.emptyState.classList.remove('hidden')
    return
  }

  elements.emptyState.classList.add('hidden')

  state.tasks.forEach(task => {
    const item = document.createElement('li')
    item.classList.add('task')
    if (task.completed) item.classList.add('completed')
    item.dataset.id = task._id

    item.innerHTML = `
      <div class="task__info">
        <h3 class="task__title">${task.title}</h3>
        ${task.description ? `<p class="task__description">${task.description}</p>` : ''}
        <div class="task__meta">
          ${task.category ? `<span>📁 ${task.category}</span>` : ''}
          ${task.priority ? `<span>⭐ ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>` : ''}
          ${task.dueDate ? `<span>🗓️ ${formatDate(task.dueDate)}</span>` : ''}
        </div>
      </div>
      <div class="task__actions">
        <button class="btn btn--ghost" data-action="toggle">${task.completed ? 'Mark pending' : 'Mark done'}</button>
        <button class="btn btn--ghost" data-action="edit">Edit</button>
        <button class="btn btn--ghost" data-action="delete">Delete</button>
      </div>
    `

    elements.taskList.append(item)
  })
}

const fetchTasks = async () => {
  const params = new URLSearchParams()
  if (state.filters.category) params.append('category', state.filters.category)
  if (state.filters.priority) params.append('priority', state.filters.priority)
  if (state.filters.status) params.append('status', state.filters.status)

  const query = params.toString()
  const data = await apiFetch(`/api/tasks${query ? `?${query}` : ''}`)
  state.tasks = data.tasks
  populateCategories()
  renderTasks()
}

const fetchCurrentUser = async () => {
  const data = await apiFetch('/api/auth/me')
  elements.userName.textContent = data.user.name
  toggleDashboard(true)
  await fetchTasks()
}

const handleLogin = async (event) => {
  event.preventDefault()
  const email = elements.inputs.loginEmail.value.trim()
  const password = elements.inputs.loginPassword.value.trim()

  try {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
    setToken(data.token)
    elements.userName.textContent = data.user.name
    toggleDashboard(true)
    await fetchTasks()
    showToast('Welcome back!')
    elements.forms.login.reset()
  } catch (error) {
    showToast(error.message, 'error')
  }
}

const handleRegister = async (event) => {
  event.preventDefault()
  const name = elements.inputs.registerName.value.trim()
  const email = elements.inputs.registerEmail.value.trim()
  const password = elements.inputs.registerPassword.value.trim()

  if (!name || !email || !password) {
    showToast('Please fill in all fields', 'error')
    return
  }

  if (password.length < 8) {
    showToast('Password must be at least 8 characters long', 'error')
    return
  }

  try {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    })
    setToken(data.token)
    elements.userName.textContent = data.user.name
    toggleDashboard(true)
    await fetchTasks()
    showToast('Account created. You are now signed in!')
    elements.forms.register.reset()
  } catch (error) {
    console.error('Registration error:', error)
    showToast(error.message || 'Registration failed. Please try again.', 'error')
  }
}

const resetTaskForm = () => {
  elements.forms.task.reset()
  elements.inputs.taskId.value = ''
  elements.taskSubmitBtn.textContent = 'Add task'
  elements.taskCancelBtn.classList.add('hidden')
  elements.inputs.taskPriority.value = 'medium'
}

const handleTaskSubmit = async (event) => {
  event.preventDefault()

  const payload = {
    title: elements.inputs.taskTitle.value.trim(),
    description: elements.inputs.taskDescription.value.trim(),
    category: elements.inputs.taskCategory.value.trim(),
    priority: elements.inputs.taskPriority.value,
    dueDate: elements.inputs.taskDueDate.value
  }

  if (!payload.title) {
    showToast('Task title is required', 'error')
    return
  }

  if (!payload.category) delete payload.category
  if (!payload.description) delete payload.description
  if (!payload.dueDate) delete payload.dueDate

  const id = elements.inputs.taskId.value

  try {
    if (id) {
      await apiFetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      })
      showToast('Task updated')
    } else {
      await apiFetch('/api/tasks', {
        method: 'POST',
        body: JSON.stringify(payload)
      })
      showToast('Task added')
    }
    await fetchTasks()
    resetTaskForm()
  } catch (error) {
    showToast(error.message, 'error')
  }
}

const handleTaskListClick = async (event) => {
  const actionBtn = event.target.closest('button[data-action]')
  if (!actionBtn) return

  const taskItem = actionBtn.closest('.task')
  if (!taskItem) return

  const taskId = taskItem.dataset.id
  const task = state.tasks.find(item => item._id === taskId)
  if (!task) return

  const action = actionBtn.dataset.action

  try {
    if (action === 'delete') {
      await apiFetch(`/api/tasks/${taskId}`, { method: 'DELETE' })
      showToast('Task removed')
      await fetchTasks()
    } else if (action === 'edit') {
      elements.inputs.taskId.value = task._id
      elements.inputs.taskTitle.value = task.title
      elements.inputs.taskDescription.value = task.description || ''
      elements.inputs.taskCategory.value = task.category || ''
      elements.inputs.taskPriority.value = task.priority || 'medium'
      elements.inputs.taskDueDate.value = task.dueDate ? task.dueDate.split('T')[0] : ''
      elements.taskSubmitBtn.textContent = 'Save changes'
      elements.taskCancelBtn.classList.remove('hidden')
      elements.inputs.taskTitle.focus()
    } else if (action === 'toggle') {
      await apiFetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed })
      })
      showToast(task.completed ? 'Marked as pending' : 'Great job! Task completed 🎉')
      await fetchTasks()
    }
  } catch (error) {
    showToast(error.message, 'error')
  }
}

const handleFilterChange = (event) => {
  const { id, value } = event.target
  if (id === 'filter-category') state.filters.category = value
  if (id === 'filter-priority') state.filters.priority = value
  if (id === 'filter-status') state.filters.status = value
  fetchTasks().catch(error => showToast(error.message, 'error'))
}

const handleLogout = (silent = false) => {
  setToken('')
  state.tasks = []
  toggleDashboard(false)
  resetTaskForm()
  if (!silent) {
    showToast('Signed out')
  }
}

const bindEvents = () => {
  elements.tabs.forEach(tab => {
    tab.addEventListener('click', () => toggleAuthView(tab.dataset.tab))
  })

  elements.forms.login.addEventListener('submit', handleLogin)
  elements.forms.register.addEventListener('submit', handleRegister)
  elements.forms.task.addEventListener('submit', handleTaskSubmit)
  elements.taskCancelBtn.addEventListener('click', resetTaskForm)
  elements.taskList.addEventListener('click', handleTaskListClick)
  elements.logoutBtn.addEventListener('click', () => handleLogout(false))

  Object.values(elements.filters).forEach(select => {
    select.addEventListener('change', handleFilterChange)
  })
}

const init = async () => {
  bindEvents()
  if (state.token) {
    try {
      await fetchCurrentUser()
      showToast('Welcome back!')
    } catch (error) {
      showToast(error.message, 'error')
    }
  }
}

init()

