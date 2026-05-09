# New E-Commerce

> **01-Ecommerce** — A standalone MERN stack application.

A premium e-commerce platform with full shopping cart flow, dynamic product inventory fetched from MongoDB, and JWT authentication.

## Tech Stack

`MongoDB, Express, React, Node.js, Axios, Lucide Icons`

## Quick Start (Local)

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally on `mongodb://localhost:27017`

### 1. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Seed the Database
```bash
cd backend
npm run seed
```

### 3. Start the Application
```bash
# Terminal 1 — Backend (port 5001)
cd backend
npm start

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

## Quick Start (Docker)

```bash
docker-compose up --build
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5001`

## Project Structure

```
01-Ecommerce/
├── backend/
│   ├── .env              # PORT, MONGO_URI, JWT_SECRET
│   ├── server.js         # Express server + routes
│   ├── seeder.js         # Database seed script
│   ├── package.json      # npm start | npm run seed
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Main application component
│   │   ├── AuthUI.jsx    # Universal auth modal
│   │   └── index.css     # Styling + responsive overrides
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml    # Standalone Docker orchestration
└── README.md             # This file
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5001` | Backend server port |
| `MONGO_URI` | `mongodb://localhost:27017/new_ecommerce` | MongoDB connection string |
| `JWT_SECRET` | `supersecretnew2026` | JWT signing secret |

---
*Part of the [MERN Stack Mega-Portfolio](../README.md) — 10 production-ready full-stack applications.*
