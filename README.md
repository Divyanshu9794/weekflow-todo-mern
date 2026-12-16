# WeekFlow — Weekly To-Do List (MERN Stack)

A mobile-first, responsive MERN Stack To-Do List application that organizes tasks by Monday–Sunday weeks, tracks Open vs. Completed progress per week, and supports creating, editing, swipe-left deleting, and searching tasks.

## Tech Stack
- **MongoDB & Mongoose**: Task persistence (`MONGO_URI` supported, with automatic `mongodb-memory-server` fallback if no MongoDB instance is configured).
- **Express.js & Node.js**: REST API (`/api/tasks`, `/api/tasks/weeks`) with keyword search and Monday–Sunday weekly grouping.
- **React 19 + Vite + Tailwind CSS v4 + Lucide Icons**: Responsive mobile-first UI.

## Features
- **Weekly Organization (Mon – Sun)**: Tasks are automatically grouped into Monday–Sunday week summary cards showing Open vs. Completed counts and progress bars. Tap any week card to expand/collapse its tasks.
- **Create & Edit Tasks**: Bottom-sheet/modal form with mandatory Title and Date & Time, plus optional Description and Priority (`Low`, `Medium`, `High`).
- **Task Status Updates**: Tap a task's status circle to toggle between `In Progress` and `Completed`, immediately updating the week's Open & Completed counts.
- **Swipe Left to Delete**: Swipe left on any task card (touch or mouse drag) to reveal the Delete button.
- **Search Tasks**: Tap the search icon in the header to search across task titles and descriptions, with **View**, **Edit**, and **Delete** actions right on each search result.

## Getting Started

1. **Install dependencies** (already installed if cloned/bootstrapped):
   ```bash
   npm run install:all
   ```

2. **Configure environment (optional)**:
   Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` if using an external MongoDB / Atlas database. If left unset, the backend automatically starts an in-memory MongoDB server and seeds sample tasks across 3 weeks.

3. **Run Backend + Frontend together**:
   ```bash
   npm run dev
   ```
   - Backend API: `http://localhost:5001`
   - Frontend UI: `http://localhost:5173`

4. **Run Tests & Build**:
   ```bash
   npm test
   npm run build
   ```
