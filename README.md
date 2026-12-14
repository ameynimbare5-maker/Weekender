# Weekender – Smart Weekend Travel & Adventure Platform

A production-oriented, scalable, and secure weekend discovery, travel planning, and adventure community platform focused on Maharashtra, India, and built to scale across India.

## Tech Stack
- **Frontend**: React.js (Vite), Tailwind CSS, React Router, Axios, React Context API, React Hook Form, Zod
- **Backend**: Node.js, Express.js, MongoDB Atlas (Mongoose), JWT (HTTP-only cookies), bcrypt, Socket.IO
- **Security**: Helmet, CORS, Rate Limiting, MongoDB Sanitization, Zod validation, Refresh Token Rotation

## Project Structure
```text
weekender/
  client/     # React + Vite SPA
  server/     # Express + Socket.IO REST API
  docs/       # Architecture, API, DB, and Security docs
```

## Getting Started (Phase 2: Setup & Authentication)

### 1. Backend Setup
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend Setup
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
