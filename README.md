# INCUBYTE Tickets

**Discover. Book. Experience.**

## 1. Project Overview

INCUBYTE Tickets is a full-stack Event Ticket Booking System built as part of the Incubyte Software Craftsperson Apprentice assessment.

- **Module 0** established the project foundation, MongoDB Atlas data models (`User`, `Event`, `Booking`), Express REST API (`/api/health`, `/api/events`), and the editorial event discovery dashboard.
- **Module 1** adds complete user authentication and role-based authorization across React, Express, and MongoDB using bcrypt password hashing, signed HS256 JWTs in HttpOnly cookies, double-submit CSRF protection, rate limiting, session initialization, and protected/admin routes.

## 2. Problem Statement

Event attendees need a reliable, transparent platform to discover upcoming live events, inspect real-time seat availability and pricing, and authenticate securely before booking tickets. Module 0 and Module 1 establish verified event discovery and hardened authentication/authorization prior to implementing admin event CRUD and atomic ticket reservations.

## 3. Key Features Currently Implemented

### Event Discovery (Module 0)
- Light editorial UI (`INCUBYTE Tickets`, warm off-white canvas, deep navy typography, muted terracotta accents, `Inter` & `Manrope` fonts).
- `GET /api/health` reporting service and live MongoDB connectivity.
- `GET /api/events` retrieving upcoming events (`eventDate > now`) sorted chronologically, with validated case-insensitive `?search=` filtering.
- Loading skeleton, empty database state (`"No upcoming events yet."`), search no-results state, and retryable error state.

### Authentication & Authorization (Module 1)
- **Public User Registration (`POST /api/auth/register`)**:
  - Validates full name, email format & normalization, password policy (minimum 8 characters including at least one letter and one number), and password confirmation match.
  - Rejects duplicate emails (`409`) and unexpected fields including `role` escalation attempts (`400`). Always assigns `role = "user"`.
  - Hashes passwords once using `bcryptjs` (cost factor 10) inside `authService.js` and never returns password hashes (`select: false` + JSON transform).
- **User Login (`POST /api/auth/login`)**:
  - Normalizes email, verifies bcrypt hash, and returns an identical generic `401` message for both unknown emails and wrong passwords.
- **Session Retrieval & Logout (`GET /api/auth/me`, `POST /api/auth/logout`)**:
  - `GET /api/auth/me` verifies the HttpOnly JWT cookie, re-queries MongoDB so deleted users or role changes take effect immediately, and returns safe user profile data.
  - `POST /api/auth/logout` enforces CSRF verification and clears session and CSRF cookies using matching attributes.
- **Role-Based Admin Authorization**:
  - `authorizeAdmin` middleware enforces `role === 'admin'` (`401` if unauthenticated, `403` for standard users) using live database user data rather than trusting stale JWT claims alone.
- **Frontend Auth Architecture**:
  - `AuthContext` initializes session state on load via `GET /api/auth/me` with proper loading state.
  - `LoginPage` and `RegisterPage` include inline validation, Show/Hide password toggles, loading states, and accessible error/success feedback.
  - `ProtectedRoute` and `AdminRoute` guard `/bookings` and `/admin` routes, redirecting unauthenticated users to `/login` with safe post-login return navigation.
  - Navigation bar dynamically reflects unauthenticated, authenticated user, and authenticated admin states.

## 4. Security Architecture & Token Storage Decision

- **Token Storage Strategy (HttpOnly Cookie + CSRF Protection)**:
  - Signed HS256 JWTs (`expiresIn: 24h`) are stored exclusively in an `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookie named `incubyte_token` — never in `localStorage` or exposed to browser JavaScript.
  - Axios (`frontend/src/services/apiClient.js`) uses `withCredentials: true` and relative `/api` paths proxied by Vite in development.
  - **CSRF Protection**: State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) carrying the session cookie validate a matching `incubyte_csrf` double-submit cookie and `X-CSRF-Token` request header using `crypto.timingSafeEqual`.
  - **Brute-Force Protection**: Authentication endpoints (`/register`, `/login`) apply a fixed-window rate limiter (default: 30 requests per 15-minute window per IP, returning `429` with `Retry-After`).
  - **Security Headers & CORS**: Express sets defensive headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`) and restricts credentialed CORS to `CLIENT_ORIGIN`.
  - **Stateless JWT Logout Note**: Clearing browser cookies ends the client session immediately; because JWTs are stateless, immediate server-side revocation before the 24h expiry would require a token-version or revocation store in a future hardening pass if needed.

## 5. Technology Stack

- **Frontend**: React, Vite, JavaScript (ES Modules), HTML5, CSS3, Tailwind CSS, React Router, Axios
- **Backend**: Node.js, Express.js, JavaScript (ES Modules), Mongoose, `bcryptjs`, `jsonwebtoken`, `cookie-parser`
- **Database**: MongoDB Atlas
- **Testing**: Jest, Supertest, `mongodb-memory-server` (`MongoMemoryReplSet`), Vitest, React Testing Library
- **Code Quality & Tooling**: ESLint, npm workspaces, Git

## 6. Project Structure

```text
ticket-booking/
├── frontend/
│   ├── src/
│   │   ├── app/                  # Root router & AuthProvider wiring
│   │   ├── components/
│   │   │   ├── events/           # EventCard, EventGrid, CategoryArtwork
│   │   │   ├── layout/           # Navbar, MainLayout
│   │   │   └── ui/               # Button, Input, LoadingState, EmptyState, ErrorState
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── components/   # PasswordInput, ProtectedRoute, AdminRoute
│   │   │   │   ├── context/      # AuthContext, authContextInstance
│   │   │   │   ├── hooks/        # useAuth
│   │   │   │   ├── pages/        # LoginPage, RegisterPage
│   │   │   │   └── services/     # authApi
│   │   │   └── events/           # useUpcomingEvents
│   │   ├── hooks/                # useDebounce
│   │   ├── pages/                # DiscoverPage, EventDetailPreviewPage, AuthPreparedPage
│   │   ├── services/             # Credentialed Axios client & eventsApi
│   │   ├── styles/               # Tailwind v4 theme tokens
│   │   ├── test/                 # Vitest & React Testing Library specs
│   │   └── main.jsx
│   ├── index.html
│   ├── eslint.config.js
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/               # Root .env loader & MongoDB connection / transaction helper
│   │   ├── controllers/          # healthController, eventController, authController
│   │   ├── middleware/           # authenticate, authorizeAdmin, csrfProtection, rateLimit, securityHeaders, validateRequest, errorHandler, notFoundHandler
│   │   ├── models/               # User, Event, Booking
│   │   ├── routes/               # /api/health, /api/events, /api/auth
│   │   ├── services/             # eventService, authService
│   │   ├── utils/                # ApiError, apiResponse, jwt, cookies
│   │   ├── validators/           # eventValidator, authValidators
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── setup/                # Isolated MongoMemoryReplSet harness
│   │   ├── unit/                 # models, errorHandler, jwtAndMiddleware
│   │   └── integration/          # health, events, auth
│   ├── eslint.config.js
│   ├── jest.config.js
│   └── package.json
├── .env                          # Single root environment file (ignored by Git)
├── .gitignore
├── package.json
└── README.md
```

## 7. Database Design

Three Mongoose models are defined in `backend/src/models/`:

1. **`User`**: `name`, unique lowercase-normalized `email`, `password` (`select: false` + serialized transform exclusion), `role` (`'user' | 'admin'`, default `'user'`), `timestamps`.
2. **`Event`**: unique uppercase `eventCode` index, `name`, `description`, `category`, `venue`, `eventDate` (indexed), non-negative `ticketPrice`, positive integer `totalSeats`, non-negative integer `availableSeats` (`<= totalSeats`), `timestamps`.
3. **`Booking`**: `user` ref, `event` ref, positive integer `ticketQuantity`, `ticketPrice`, `totalPrice`, `bookingDate`, `status` (`'confirmed' | 'cancelled'`), indexes on `{ user: 1, bookingDate: -1 }` and `{ event: 1, status: 1 }`, `timestamps`.

## 8. Current API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Reports Express and live MongoDB connectivity (`200` / `503`). |
| `GET` | `/api/events` | Public | Lists upcoming events (`eventDate > now`) with optional `?search=`. |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Registers a `user` account (`201`), hashes password, sets session & CSRF cookies. |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Verifies credentials (`200`), sets session & CSRF cookies. |
| `GET` | `/api/auth/me` | Authenticated | Returns verified current user profile (`200`) or `401`. |
| `POST` | `/api/auth/logout` | Cookie + CSRF | Clears authentication and CSRF cookies (`200`). |

## 9. Installation & Environment Configuration

```bash
npm run install:all
```

Configure the single root `.env` file (`<repo-root>/.env`):

```env
MONGODB_URI=
JWT_SECRET=
PORT=5000
```

Optional overrides supported by `backend/src/config/env.js`:
- `CLIENT_ORIGIN` (defaults to `http://localhost:5173`)
- `JWT_EXPIRES_IN` (defaults to `24h`)

Both `MONGODB_URI` and `JWT_SECRET` are required for backend startup (`backend/src/server.js` fails clearly if either is missing).

## 10. Startup, Test & Lint Commands

```bash
# Start backend (Express on PORT)
npm run dev:backend

# Start frontend (Vite on http://localhost:5173, proxying /api)
npm run dev:frontend

# Run all automated tests
npm test

# Run backend Jest + Supertest suite (isolated MongoMemoryReplSet)
npm run test:backend

# Run frontend Vitest + React Testing Library suite
npm run test:frontend

# Run ESLint across both workspaces
npm run lint
```

### Latest Verified Test Results
- **Backend (`npm run test:backend`)**: 6 test suites passed, 36/36 tests passed (`models`, `errorHandler`, `jwtAndMiddleware`, `health`, `events`, `auth`).
- **Frontend (`npm run test:frontend`)**: 3 test files passed, 14/14 tests passed (`EventCard`, `DiscoverPage`, `AuthFlows`).
- **ESLint (`npm run lint`)**: 0 errors, 0 warnings across frontend and backend.

## 11. Current Implementation Status

- **Module 0 (Foundation & Event Discovery Dashboard)**: Complete.
- **Module 1 (Authentication, JWT Security & Role Authorization)**: Complete.
- **Upcoming Modules (Not Yet Implemented)**:
  - Admin event management (create/update/delete events)
  - Full multi-criteria event filtering and single-event detail endpoint
  - Atomic ticket booking and cancellation transactions (`/bookings` implementation)
  - CI/CD workflow automation under `.github/`

## 12. AI Usage Documentation

AI coding assistance usage for this repository will be documented truthfully here as development progresses across modules, recording actual tools used, tasks assisted, and manual verification performed.
