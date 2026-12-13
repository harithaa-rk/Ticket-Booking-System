# INCUBYTE Tickets

**Discover. Book. Experience.**

## 1. Project Overview

INCUBYTE Tickets is a full-stack Event Ticket Booking System built as part of the Incubyte Software Craftsperson Apprentice assessment. Module 0 establishes the production-grade architectural foundation, MongoDB Atlas data models, Express REST API, and an editorial event discovery dashboard built with React, Vite, and Tailwind CSS.

## 2. Problem Statement

Event attendees need a reliable, transparent platform to discover upcoming live events, inspect real-time seat availability and pricing, and reserve tickets safely without overbooking. Module 0 lays the foundation for accurate event discovery and transaction-ready persistence before layering authentication, event administration, and atomic seat booking in subsequent modules.

## 3. Key Features Currently Implemented (Module 0)

- **Event Discovery Dashboard**:
  - Editorial light-theme layout (`INCUBYTE Tickets`, warm off-white canvas, deep navy typography, muted terracotta accents, `Inter` & `Manrope` fonts).
  - Top navigation shell with `Discover`, `My Bookings` (protected route preparation), `Login`, and `Register` route stubs.
  - Responsive multi-column event grid powered by live backend API responses.
  - Event-name search with debounced typing, explicit form submission, request cancellation (`AbortController`), empty database state (`"No upcoming events yet."`), no-results state, loading skeleton state, and retryable error state.
  - Neutral category-specific geometric card artwork fallback (no fabricated event imagery or fake records).
- **Backend API & Persistence**:
  - `GET /api/health` reporting real-time Express and MongoDB connectivity.
  - `GET /api/events` retrieving upcoming events (`eventDate > now`) sorted chronologically, with validated case-insensitive name search.
  - Standardized JSON response and centralized error-handling middleware that hides internal stack traces and credentials.
  - Mongoose models (`User`, `Event`, `Booking`) with strict schema validations, unique indexes, and reusable transaction session preparation (`withTransaction`).

## 4. Technology Stack

- **Frontend**: React, Vite, JavaScript (ES Modules), HTML5, CSS3, Tailwind CSS, React Router, Axios
- **Backend**: Node.js, Express.js, JavaScript (ES Modules), Mongoose
- **Database**: MongoDB Atlas
- **Testing**: Jest, Supertest, `mongodb-memory-server` (`MongoMemoryReplSet`), Vitest, React Testing Library
- **Code Quality & Tooling**: ESLint, npm workspaces, Git

## 5. Initial Architecture

```text
ticket-booking/
├── frontend/
│   ├── src/
│   │   ├── app/            # Root router & application shell
│   │   ├── components/
│   │   │   ├── events/     # EventCard, EventGrid, CategoryArtwork
│   │   │   ├── layout/     # Navbar, MainLayout
│   │   │   └── ui/         # Button, Input, LoadingState, EmptyState, ErrorState
│   │   ├── features/
│   │   │   └── events/     # useUpcomingEvents feature hook
│   │   ├── hooks/          # Reusable hooks (useDebounce)
│   │   ├── pages/          # DiscoverPage, EventDetailPreviewPage, AuthPreparedPage
│   │   ├── services/       # Relative Axios client & events API wrapper
│   │   ├── styles/         # Tailwind v4 theme tokens & base typography
│   │   ├── test/           # Vitest & React Testing Library specs
│   │   └── main.jsx
│   ├── index.html
│   ├── eslint.config.js
│   ├── vite.config.js      # Proxies /api to local Express server
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/         # Root .env loader & MongoDB connection / transaction helper
│   │   ├── controllers/    # HTTP request/response orchestration
│   │   ├── middleware/     # Validation, 404, and centralized error handling
│   │   ├── models/         # User, Event, Booking Mongoose schemas
│   │   ├── routes/         # Express route definitions under /api
│   │   ├── services/       # Event query business logic
│   │   ├── utils/          # ApiError & consistent JSON response helpers
│   │   ├── validators/     # Query parameter validators
│   │   ├── app.js          # Express app factory
│   │   └── server.js       # HTTP server & DB startup entrypoint
│   ├── tests/
│   │   ├── setup/          # Isolated MongoMemoryReplSet harness
│   │   ├── unit/           # Model validation & error-handler tests
│   │   └── integration/    # /api/health and /api/events Supertest specs
│   ├── eslint.config.js
│   ├── jest.config.js
│   └── package.json
├── .env                    # Single root environment file (ignored by Git)
├── .gitignore
├── package.json            # npm workspaces & root scripts
└── README.md
```

## 6. Database Design

Three Mongoose models are established in `backend/src/models/`:

1. **`User`**:
   - `name` (required string)
   - `email` (required, unique, lowercase-normalized string)
   - `password` (required string)
   - `role` (`'user' | 'admin'`, defaults to `'user'`)
   - `timestamps`
2. **`Event`**:
   - `eventCode` (required, unique, uppercase-trimmed string with unique index)
   - `name`, `description`, `category`, `venue` (required strings)
   - `eventDate` (required Date, indexed)
   - `ticketPrice` (required non-negative number)
   - `totalSeats` (required positive integer)
   - `availableSeats` (required non-negative integer validated against `availableSeats <= totalSeats`)
   - `timestamps`
3. **`Booking`**:
   - `user` (`ObjectId` ref `User`), `event` (`ObjectId` ref `Event`)
   - `ticketQuantity` (positive integer), `ticketPrice`, `totalPrice` (non-negative numbers)
   - `bookingDate` (Date), `status` (`'confirmed' | 'cancelled'`, default `'confirmed'`)
   - Indexed on `{ user: 1, bookingDate: -1 }` and `{ event: 1, status: 1 }`
   - `timestamps`

## 7. Current API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns service health and live MongoDB connectivity (`200` when connected, `503` when disconnected). |
| `GET` | `/api/events` | Lists upcoming events (`eventDate > now`) sorted by date. Supports optional `?search=<name>` filtering. |

All endpoints follow a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": []
}
```

Errors return:

```json
{
  "success": false,
  "message": "An appropriate error message",
  "errors": []
}
```

## 8. Installation Instructions

Prerequisites: Node.js 20+ (tested on v22.17.0) and npm 10+.

```bash
npm run install:all
```

## 9. Environment Configuration

Use **only** the root `.env` file (`<repo-root>/.env`):

```env
MONGODB_URI=
JWT_SECRET=
PORT=5000
```

- `MONGODB_URI`: MongoDB Atlas replica-set connection string (required to start the backend server).
- `JWT_SECRET`: Signing secret for future authentication modules.
- `PORT`: Backend HTTP port (defaults to `5000`).

The backend resolves `<repo-root>/.env` regardless of working directory and never exposes environment secrets to the frontend or API responses.

## 10. Startup Instructions

### Backend Startup

```bash
npm run dev:backend
# or for production mode:
npm run start:backend
```

The API listens on `http://localhost:5000` (or the configured `PORT`).

### Frontend Startup

```bash
npm run dev:frontend
```

The Vite development server starts on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000`.

## 11. Test & Lint Commands

```bash
# Run all workspace tests (backend + frontend)
npm test

# Run backend Jest + Supertest suite (uses isolated MongoMemoryReplSet)
npm run test:backend

# Run frontend Vitest + React Testing Library suite
npm run test:frontend

# Run ESLint across both backend and frontend
npm run lint
```

## 12. Current Implementation Status

- **Module 0 (Foundation & Event Discovery Dashboard)**: Complete.
- **Upcoming Modules (Not Yet Implemented)**:
  - User registration, login, and JWT route protection
  - Admin event management (create/update/delete)
  - Full multi-criteria event filtering and single-event detail endpoint
  - Atomic ticket booking and cancellation transactions
  - CI/CD workflow automation under `.github/`

## 13. AI Usage Documentation

AI coding assistance usage for this repository will be documented truthfully here as development progresses across modules, recording actual tools used, tasks assisted, and manual verification performed.
