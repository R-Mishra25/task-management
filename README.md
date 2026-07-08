# TaskForge – Enterprise Personal Task Management System

A production-ready full-stack MERN application for enterprise-level personal task management. Built with React, TypeScript, Express, and MongoDB Atlas.

## Features

- **Authentication** – Username/password registration & login with JWT, bcrypt hashing, and Zod validation
- **Task Management** – Create, edit, delete, archive, restore, duplicate, and mark tasks complete/in-progress/cancelled
- **Dashboard** – Stats cards, today's tasks, upcoming tasks, recent activity, productivity score, completion percentage
- **Charts** – Task status distribution, category distribution, monthly productivity (Recharts)
- **Activity Timeline** – Automatic logging of every task action in reverse chronological order
- **Analytics** – Completion rate, productivity score, completed today/week/month, overdue tasks, average completion time
- **Search & Filters** – Search by title/description/category, filter by status/priority/category/archived, sort by newest/oldest/due date/priority/recently updated
- **Dark/Light Mode** – Full theme support with system preference detection
- **Responsive Design** – Optimized for desktop, tablet, and mobile
- **Loading States** – Skeletons, spinners, and empty states throughout
- **Toast Notifications** – Success/error feedback for all actions
- **Confirmation Dialogs** – Destructive actions require confirmation

## Tech Stack

### Frontend
- React 19 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- React Router DOM
- React Hook Form + Zod
- TanStack Query
- Framer Motion
- Recharts
- Lucide React
- Axios

### Backend
- Node.js + Express.js
- MongoDB Atlas + Mongoose
- JWT Authentication + bcryptjs
- Helmet, CORS, Express Rate Limit
- Zod validation
- dotenv

## Project Structure

```
taskforge/
├── frontend/          # React + TypeScript frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   │   ├── ui/            # shadcn/ui components
│   │   │   ├── layout/        # Sidebar, Navbar, AppLayout
│   │   │   ├── common/        # EmptyState, ConfirmDialog, Skeletons
│   │   │   ├── tasks/         # TaskCard, TaskForm, Badges
│   │   │   └── dashboard/     # Charts, ActivityTimeline
│   │   ├── context/       # AuthContext, ThemeContext
│   │   ├── hooks/         # use-tasks, use-api, use-toast
│   │   ├── lib/api/       # API client layer (Axios)
│   │   ├── pages/         # Route pages
│   │   ├── types/        # TypeScript types
│   │   └── index.css      # Design system
│   ├── .env.example
│   └── package.json
│
├── backend/           # Express + Mongoose backend
│   ├── config/        # Environment & database config
│   ├── controllers/   # Route controllers
│   ├── middleware/    # Auth, error handling, rate limiting, validation
│   ├── models/        # Mongoose models (User, Task, ActivityLog)
│   ├── routes/        # Express routes
│   ├── services/      # Business logic layer
│   ├── utils/         # JWT utilities
│   ├── validators/    # Zod validation schemas
│   ├── .env.example
│   ├── server.js      # Entry point
│   └── package.json
│
└── README.md
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/profile` | Get current user profile |
| PUT | `/api/auth/profile` | Update username |
| PUT | `/api/auth/password` | Change password |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (with search, filter, sort, pagination) |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Get single task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| PATCH | `/api/tasks/:id/archive` | Archive task |
| PATCH | `/api/tasks/:id/restore` | Restore task |
| PATCH | `/api/tasks/:id/status` | Update status |
| PATCH | `/api/tasks/:id/priority` | Update priority |
| POST | `/api/tasks/:id/duplicate` | Duplicate task |

### Dashboard & Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Get dashboard data |
| GET | `/api/analytics` | Get analytics data |
| GET | `/api/activity` | Get activity logs |

## Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB Atlas account

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy the environment file and configure:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your values:
   ```
   PORT=5000
   NODE_ENV=development
   MONGO_URI=<your_mongodb_atlas_connection_string>
   JWT_SECRET=<your_random_secret_key>
   CLIENT_URL=http://localhost:5173
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy the environment file and configure:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```
   VITE_API_URL=http://localhost:5000/api
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open `http://localhost:5173` in your browser.

## Deployment

### Frontend (Vercel)
1. Push to GitHub
2. Import the `frontend/` directory in Vercel
3. Set `VITE_API_URL` environment variable to your deployed backend URL
4. Deploy

### Backend (Render)
1. Push to GitHub
2. Create a new Web Service in Render pointing to the `backend/` directory
3. Set environment variables: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL`
4. Build command: `npm install`
5. Start command: `npm start`

### Database (MongoDB Atlas)
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user
3. Whitelist your IP (or `0.0.0.0/0` for production)
4. Copy the connection string to your backend `.env` as `MONGO_URI`

## Security Features

- JWT-based authentication with 7-day expiry
- bcrypt password hashing (12 rounds)
- Helmet for secure HTTP headers
- CORS configured for the client URL
- Express rate limiting (auth: 20 req/15min, API: 300 req/15min)
- Zod validation on all inputs (frontend + backend)
- Centralized error handling
- Protected routes (frontend + backend)
- User data isolation — every query is scoped to the authenticated user
- Username uniqueness enforced at database level (case-insensitive)

## MongoDB Collections

### Users
- `username` (unique, lowercase, 4-20 chars, alphanumeric + _ .)
- `password` (bcrypt hash)
- `createdAt`, `updatedAt`

### Tasks
- `userId` (ref: User)
- `title`, `description`, `category`, `priority`, `status`
- `startDate`, `dueDate`, `notes`
- `archived`, `completedAt`
- `createdAt`, `updatedAt`

### ActivityLogs
- `userId` (ref: User)
- `taskId` (ref: Task)
- `action` (created_task, updated_task, deleted_task, archived_task, restored_task, changed_priority, changed_status, completed_task, duplicated_task, cancelled_task, updated_notes)
- `oldValue`, `newValue`
- `timestamp`

## License

MIT
