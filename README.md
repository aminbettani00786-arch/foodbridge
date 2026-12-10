# FoodBridge

> **Rescue surplus food before it expires—connecting local kitchens, bakeries, and markets with community shelters and food pantries in real time.**

---

## Problem Statement

Roughly one-third of all food produced globally is lost or wasted each year, while millions of people face food insecurity. In cities, restaurants, bakeries, and grocers frequently end the day with safe, edible surplus that spoils simply because there is no fast, structured way to notify nearby shelters and coordinate pickup before quality drops.

---

## Solution

**FoodBridge** is a full-stack surplus food redistribution platform that bridges commercial food donors and verified community receivers:

- **Donors** (restaurants, bakeries, grocery markets) post surplus items with quantity, pickup neighborhood, and expiry time in seconds.
- **Urgency-first dispatch** automatically classifies listings as `urgent` (< 2 hours), `soon` (< 6 hours), `fresh`, or `expired` and surfaces urgent items at the top.
- **Receivers** (shelters, food pantries, community kitchens) browse, search, filter by category/area, and atomically claim batches with one click—eliminating double-booking.
- **Verified handoffs** track every listing from `available` → `claimed` → `collected`, feeding live impact metrics and analytics.

---

## Features

- **Role-Based Authentication & Protected Routes**: JWT authentication with `bcryptjs` password hashing, `AuthContext` session persistence, role selection (`donor` or `receiver`), and role-gated navigation.
- **Landing Page**: Startup-grade marketing page featuring live dispatch preview, global food waste statistics, platform capabilities, a 3-step workflow, and API/database status.
- **Donor Workspace (`My Listings`)**: Tabular management of own listings with status and urgency badges, modal forms to add/edit listings, delete confirmation dialog, and one-click **Mark as Collected** for claimed items.
- **Receiver Workspace (`Browse Food` & `My Claims`)**: Responsive card grid with live search, category filter (`Cooked Meals`, `Bakery`, `Fruits and Vegetables`, `Packaged Food`, `Dairy`), area filter, red **Urgent** badges with live countdowns (`Expires in 1h 20m`), one-click **Claim**, and a dedicated claims tracker.
- **Impact Dashboard**: Four key metric cards (**Meals Saved**, **Active Listings**, **Claimed**, **Collected**), Recharts bar chart (listings per category), Recharts donut chart (status distribution), and a live **Recent Activity** feed.
- **Profile & Notifications**: Account profile view, working logout, accessible native `<dialog>` modals, loading spinners, empty states, and toast notifications.

---

## Tech Stack

### Frontend (`/client`)
- **React 19** + **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`) with the **Inter** font
- **React Router** (`react-router-dom`)
- **Recharts** for impact analytics charts

### Backend (`/server`)
- **Node.js** (ES Modules) + **Express 5**
- **SQLite** via **better-sqlite3** (WAL mode & foreign keys enabled)
- **jsonwebtoken** (JWT auth) & **bcryptjs** (password hashing)
- **cors**

### Tooling
- **concurrently** in root `package.json` to run client and server together

---

## Project Structure

```text
.
├── client/                 # React + Vite + Tailwind CSS + Recharts frontend
│   ├── src/
│   │   ├── components/     # Reusable UI (Navbar, Button, Card, Modal, Input, Toast, Spinner, StatusBadge, ProtectedRoute)
│   │   ├── context/        # AuthContext (JWT localStorage persistence)
│   │   ├── pages/          # Home, Login, Signup, Dashboard, MyListings, Browse, MyClaims, Profile
│   │   └── utils/          # Countdown & listing sorting helpers
│   └── vite.config.js      # Vite dev server (port 5173) with /api proxy -> 127.0.0.1:5000
├── server/                 # Node.js ESM + Express + SQLite backend
│   ├── middleware/         # JWT authenticate & requireRole middleware
│   ├── routes/             # auth, listings, my, stats route modules
│   ├── src/index.js        # Express entrypoint (port 5000)
│   ├── utils/              # Urgency computation & sorting helpers
│   ├── db.js               # SQLite connection, schema creation & health check
│   ├── seed.js             # Database seed script
│   └── test-api.js         # Automated API endpoint test suite
├── package.json            # Root scripts (npm run dev, install:all, build)
├── .gitignore
└── README.md
```

---

## Installation & Setup (Step by Step)

### Prerequisites
- **Node.js** v20+ (tested on Node v24)
- **npm**

### 1. Install all dependencies
From the project root, install dependencies for the root, `/server`, and `/client`:

```bash
npm run install:all
```

*(Alternatively, run `npm install` in the root, `server/`, and `client/` individually.)*

### 2. Seed the SQLite database
Run the seed script inside `/server` to create the tables and populate 3 donors, 2 receivers, and 20 realistic food listings:

```bash
cd server
npm run seed
cd ..
```

*(Or from the root: `npm run seed --prefix server`.)*

### 3. Start the application
From the project root, start both the Express API (`http://127.0.0.1:5000`) and Vite frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Open **http://localhost:5173** in your browser. Vite automatically proxies all `/api/*` requests to the Express server on port `5000`.

### Optional Commands
- Run backend only: `npm run dev:server`
- Run frontend only: `npm run dev:client`
- Build production client bundle: `npm run build`
- Run automated backend API tests (while server is running): `node server/test-api.js`

---

## Demo Login Accounts

All seeded accounts share the password **`password123`**:

| Role | Organization Name | Email | Password | Area |
| :--- | :--- | :--- | :--- | :--- |
| **Donor** | Green Hearth Bistro | `donor1@surplusfood.local` | `password123` | Downtown |
| **Donor** | Golden Crust Bakery | `donor2@surplusfood.local` | `password123` | Midtown |
| **Donor** | Harbor Fresh Market | `donor3@surplusfood.local` | `password123` | Harbor District |
| **Receiver** | Eastside Community Kitchen | `receiver1@surplusfood.local` | `password123` | Eastside |
| **Receiver** | Northgate Food Pantry | `receiver2@surplusfood.local` | `password123` | Northgate |

---

## API Endpoints

### Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Verifies server & SQLite database connectivity (`SELECT 1`) |

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Registers a `donor` or `receiver`, hashes password, returns JWT + user |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns JWT + user |
| `GET` | `/api/auth/me` | Authenticated | Validates Bearer JWT and returns current user profile |

### Food Listings
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/listings` | Public | Lists food with optional `?search=&category=&area=&status=`, computed `urgency`, sorted urgent-first |
| `POST` | `/api/listings` | Donor only | Creates a new surplus food listing |
| `PUT` | `/api/listings/:id` | Owning Donor | Updates listing details |
| `DELETE` | `/api/listings/:id` | Owning Donor | Deletes a listing |
| `PATCH` | `/api/listings/:id/claim` | Receiver only | Claims an `available` listing |
| `PATCH` | `/api/listings/:id/collect` | Owning Donor | Marks a `claimed` listing as `collected` |

### Personal Queues & Stats
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/my/listings` | Donor only | Returns listings created by the signed-in donor |
| `GET` | `/api/my/claims` | Receiver only | Returns listings claimed/collected by the signed-in receiver |
| `GET` | `/api/stats` | Public | Returns `totalMealsSaved`, `activeListings`, `claimedCount`, `collectedCount`, and `listingsPerCategory` |

---

## Screenshots

> Add screenshots of the running application in `docs/screenshots/` and link them below:

| View | Preview |
| :--- | :--- |
| **Landing Page** | `![FoodBridge Landing Page](docs/screenshots/landing.png)` |
| **Impact Dashboard** | `![Impact Dashboard](docs/screenshots/dashboard.png)` |
| **Browse Food (Receiver)** | `![Browse Food](docs/screenshots/browse.png)` |
| **My Listings (Donor)** | `![My Listings](docs/screenshots/my-listings.png)` |

---

## Future Scope

- **Real-Time Alerts**: WebSocket or push/SMS notifications to nearby receivers when an `urgent` batch is posted.
- **Interactive Map & Route Optimization**: Geolocation coordinates, radius filtering, and pickup ETA routing for volunteer couriers.
- **Photo Uploads & Food Safety Checklists**: Allergen tags, temperature logs, and expiry photo verification.
- **Scheduled Recurring Donations**: Automated daily/weekly postings for bakeries and supermarkets with predictable closing-time surplus.
- **Exportable ESG & Tax Reports**: Monthly CSV/PDF summaries of diverted food weight and estimated CO₂e emissions saved.

---

## Team

**Team FoodBridge**
- **Muhammad Amin** — Team Lead
- **Mustansaar Saeed** — Team Member
