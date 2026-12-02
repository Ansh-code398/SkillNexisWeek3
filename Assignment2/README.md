# Assignment 2: Image Upload Feature

Image upload and gallery application built with Bun, Express, Multer, local MongoDB (`mongodb://127.0.0.1:27017/week3_uploads_db`), and React.

## Features
- `POST /api/uploads` endpoint powered by Multer `diskStorage` with MIME/extension filtering and 5MB size limit.
- Static serving of uploaded files via `/uploads` and metadata persistence in MongoDB.
- React drag-and-drop / file picker with live client-side preview (`URL.createObjectURL`), caption support, lightbox modal, and delete functionality.

## Running the Project

### 1. Backend
```bash
cd backend
bun install
bun run dev # runs on http://localhost:5005
```

### 2. Frontend
```bash
cd frontend
bun install
bun run dev # runs on http://localhost:5175
```
