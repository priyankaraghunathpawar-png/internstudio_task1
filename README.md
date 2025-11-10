# FocusFlow To-Do Application

FocusFlow is a full-stack task manager that helps you capture, prioritize, and complete your work across devices. It pairs a polished responsive interface with a secure Node.js/Express backend and MongoDB for persistent storage.

## Features

- User registration and login backed by hashed passwords and JWT authentication
- Task CRUD with optional description, category, priority, and due date metadata
- Filters for category, priority, and completion status
- Inline editing, completion toggles, and instant feedback toasts
- Responsive layout that adapts from desktop dashboards to mobile-first lists

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB 6+ running locally or remotely

### Setup

1. Install dependencies
   ```bash
   npm install
   ```
2. Copy `env.sample` to `.env` and adjust values
   ```bash
   cp env.sample .env
   ```
   **Important:** Update `JWT_SECRET` in `.env` to a strong random string for production use.

3. **Start MongoDB** (if running locally)
   - Make sure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017/todo_app`
   - Or update `MONGODB_URI` in `.env` with your MongoDB connection string

4. Start the development server
   ```bash
   npm run dev
   ```
   The Express server serves the API and static frontend on `http://localhost:4000`.

### Troubleshooting

**Unable to login or register:**
1. **Check if the server is running:**
   - Look for "Server listening on port 4000" in the console
   - If you see "Failed to connect to MongoDB", MongoDB is not running

2. **Check MongoDB connection:**
   - Ensure MongoDB is installed and running
   - Verify the connection string in `.env` matches your MongoDB setup
   - For local MongoDB: `mongodb://localhost:27017/todo_app`

3. **Check browser console:**
   - Open browser DevTools (F12) and check the Console tab for errors
   - Check the Network tab to see if API requests are failing

4. **Verify environment variables:**
   - Ensure `.env` file exists and contains `JWT_SECRET`, `MONGODB_URI`, and `PORT`
   - The `JWT_SECRET` should be set (even if it's the default for testing)

### Scripts

- `npm start` – run the production server
- `npm run dev` – run server with automatic reloads (nodemon)
- `npm run lint` – lint source and public scripts

## Project Structure

```
.
├── public/                # Frontend (HTML, CSS, JS)
├── src/
│   ├── controllers/       # Route handlers
│   ├── middleware/        # Reusable middleware (auth)
│   ├── models/            # Mongoose models
│   ├── routes/            # Express routers
│   ├── app.js             # App assembly
│   └── server.js          # Entry point
├── env.sample             # Environment variable template
├── package.json
└── README.md
```

## API Overview

| Method | Endpoint         | Description             |
|--------|------------------|-------------------------|
| POST   | `/api/auth/register` | Create a new user       |
| POST   | `/api/auth/login`    | Log in an existing user |
| GET    | `/api/auth/me`       | Fetch the current user  |
| GET    | `/api/tasks`         | List tasks (supports `category`, `priority`, `status` filters) |
| POST   | `/api/tasks`         | Create a task           |
| PATCH  | `/api/tasks/:id`     | Update a task           |
| DELETE | `/api/tasks/:id`     | Delete a task           |

All task routes require an `Authorization: Bearer <token>` header obtained from the auth endpoints.

## Future Enhancements

- Shareable or collaborative task boards
- Drag-and-drop ordering and Kanban views
- Reminders and calendar integrations
- Offline caching and PWA packaging

## License

MIT ©

