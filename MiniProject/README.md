# Mini Project: Task Manager Application

Full-stack task tracking web application with user authentication, multi-criteria filtering, and MongoDB persistence (`mongodb://127.0.0.1:27017/week3_taskmanager_db`).

## Features
- JWT user registration and login.
- Dashboard with live status summary counts (`Total`, `To Do`, `In Progress`, `Done`).
- Filter tasks by status, priority, category, and keyword search, with sorting by newest, due date, or last updated.
- Full CRUD via modal editor and inline status switcher.

## Running the Project

### 1. Backend
```bash
cd backend
bun install
bun run dev # runs on http://localhost:5006
```

### 2. Frontend
```bash
cd frontend
bun install
bun run dev # runs on http://localhost:5176
```
