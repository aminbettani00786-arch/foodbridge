# Surplus Food

Full-stack web application with a React + Vite frontend and a Node.js + Express + SQLite backend.

## Project Structure

```text
.
├── client/          # React, Vite, Tailwind CSS, react-router-dom, recharts
├── server/          # Node.js (ESM), Express, better-sqlite3, cors, jsonwebtoken, bcryptjs
├── package.json     # Root scripts using concurrently
└── README.md
```

## Prerequisites

- Node.js 20+ (tested with Node 24)
- npm

## Installation

Install root, server, and client dependencies:

```bash
npm run install:all
```

## Running the App

Start both the Express server (`http://localhost:5000`) and the Vite dev server (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

You can also run them individually:

```bash
npm run dev:server
npm run dev:client
```

## API & Proxy

- The Vite dev server runs on port `5173` and proxies `/api` requests to `http://localhost:5000`.
- `GET /api/health` checks the SQLite database connection and returns server/database health status.
