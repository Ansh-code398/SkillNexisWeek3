# Assignment 1: Full Stack To-Do Application

Full Stack To-Do List application built with Bun, Express, local MongoDB (`mongodb://127.0.0.1:27017/week3_todo_db`), and React with routing (`react-router-dom`).

## Features
- JWT-based user registration and login (`/register`, `/login`).
- Protected `/tasks` route with user-scoped task persistence in MongoDB.
- Full CRUD operations: add tasks, edit inline, toggle completion, delete, and filter by status/priority.

## Running the Project

### 1. Backend
```bash
cd backend
bun install
bun run dev # runs on http://localhost:5004
```

### 2. Frontend
```bash
cd frontend
bun install
bun run dev # runs on http://localhost:5174
```
