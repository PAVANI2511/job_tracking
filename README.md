# JobTrack — MERN Stack Job Application Management System

JobTrack is a full-stack job application management dashboard built with the **MERN stack** (MongoDB Atlas, Express.js, React.js + Vite, Node.js) and styled with **Tailwind CSS**. It helps job seekers track every opportunity from initial application through offer or rejection with real-time MongoDB-backed analytics.

---

## Features

- **Authentication & Security**
  - User registration and login with JWT authentication
  - Password hashing with `bcryptjs` (never stored in plain text)
  - Protected frontend routes and JWT-protected backend endpoints
  - Strict user-level data isolation (users can only view/edit/delete their own applications)
  - Logout and session validation via `GET /api/auth/me`
- **Job Application Management (Full CRUD)**
  - Add, view all, view details, edit, and delete (with confirmation modal) applications
  - Track Company Name, Job Position, Application Status, Applied Date, Location, Job Type (`Full-time`, `Internship`, `Part-time`), Job Description/Notes, and Job Application URL
  - Exact pipeline statuses: `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`
- **Interactive Analytics Dashboard**
  - Real-time KPI cards: Total Applications, Applied, Assessment, Interview, Selected, and Rejected
  - Response Rate calculation with progress bar (`(Assessment + Interview + Selected + Rejected) / Total × 100`)
  - Interactive Application Status Bar Chart (Recharts)
  - Recent Applications table (latest 5 entries)
  - 100% derived from MongoDB aggregation queries (no hardcoded or mock values)
- **Search, Filter & Sorting**
  - Debounced search by company name or job position
  - Filter by application status (dropdown and quick filter pills)
  - Sort by Applied Date (Newest / Oldest) and Company Name (A–Z / Z–A, case-insensitive)
  - All search, filter, and sort controls work together seamlessly
- **Modern Responsive SaaS UI**
  - Clean light theme with blue/indigo/purple accent palette
  - Collapsible sidebar navigation for mobile + sticky top navbar
  - Desktop data table and responsive mobile cards
  - Distinct color-coded status badges, inline form validation, and toast notifications

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React.js (JavaScript), Vite, Tailwind CSS v4, React Router DOM, Axios, Recharts, Lucide Icons, React Hot Toast |
| **Backend** | Node.js, Express.js, express-validator, Helmet, CORS, Morgan |
| **Database** | MongoDB Atlas, Mongoose |
| **Auth** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |

---

## Application Pages

All routes are configured in `client/src/App.jsx`. Private routes are wrapped with `ProtectedRoute` and rendered inside `DashboardLayout`.

| Page Component | Route | Access | Description & Actions |
| --- | --- | --- | --- |
| `LoginPage` (`client/src/pages/LoginPage.jsx`) | `/login` | Public | Split-panel SaaS sign-in page with email/password validation, show/hide password toggle, inline error display, and redirect to `/dashboard` on login. Redirects authenticated users to `/dashboard`. |
| `RegisterPage` (`client/src/pages/RegisterPage.jsx`) | `/register` | Public | Account creation page with full name, email, password, and confirm-password validation, password visibility toggle, inline error display, and automatic login on success. |
| `DashboardPage` (`client/src/pages/DashboardPage.jsx`) | `/dashboard` | Private | Analytics dashboard fed exclusively by `GET /api/applications/stats`: greeting banner, 6 KPI stat cards (Total, Applied, Assessment, Interview, Selected, Rejected), Recharts status bar chart (`isAnimationActive={false}` with `CustomTooltip`), Response Rate progress bar and breakdown list, and latest 5 Recent Applications (desktop table + responsive mobile cards). |
| `ApplicationsPage` (`client/src/pages/ApplicationsPage.jsx`) | `/applications` | Private | Full application manager with debounced search (company or position), status filter dropdown + quick filter pills, sort dropdown (`newest`, `oldest`, `company_asc`, `company_desc`), reset filters button, desktop data table, responsive mobile cards, and delete confirmation modal. |
| `AddApplicationPage` (`client/src/pages/AddApplicationPage.jsx`) | `/applications/new` | Private | Create-application page wrapping `ApplicationForm` with server error handling and redirect to the newly created detail page on submit. |
| `ApplicationDetailPage` (`client/src/pages/ApplicationDetailPage.jsx`) | `/applications/:id` | Private | Full view of a single application displaying status badge, company header, applied date, job type, location, last updated timestamp, notes/description, clickable external job URL, and Edit / Delete (with confirmation modal) actions. |
| `EditApplicationPage` (`client/src/pages/EditApplicationPage.jsx`) | `/applications/:id/edit` | Private | Loads an existing application by ID, pre-populates `ApplicationForm`, handles loading/not-found states, saves changes via `PUT /api/applications/:id`, and navigates back to the detail page. |

> Fallback routes (`/` and `*`) automatically redirect to `/dashboard` (which redirects unauthenticated users to `/login`).

---

## Functions Reference

### Frontend Functions

#### Root & Layout
| File | Function / Symbol | Purpose |
| --- | --- | --- |
| `client/src/App.jsx` | `App()` | Sets up `AuthProvider`, `BrowserRouter` (with React Router v7 future flags `v7_startTransition` and `v7_relativeSplatPath`), global `Toaster`, public routes, protected routes, and fallback redirects. |
| `client/src/main.jsx` | Entry point (`createRoot`) | Mounts `<App />` into `#root` under React `StrictMode` and imports `index.css`. |
| `client/src/layouts/DashboardLayout.jsx` | `getPageMeta(pathname)` | Returns the top navbar `title` and `subtitle` based on the current route path. |
| `client/src/layouts/DashboardLayout.jsx` | `DashboardLayout()` | Renders the collapsible mobile sidebar, persistent desktop sidebar, sticky top navbar, user initials badge, and `<Outlet />`. |
| `client/src/layouts/DashboardLayout.jsx` | `handleLogout()` | Clears auth state via `logout()` and redirects to `/login`. |

#### Context (`client/src/context/AuthContext.jsx`)
| Function | Purpose |
| --- | --- |
| `AuthProvider({ children })` | Manages global `user`, `token`, `loading`, and `isAuthenticated` state; persists JWT token and user metadata in `localStorage`. |
| `persistSession(newToken, newUser)` | Saves JWT token and user object to `localStorage` and updates React state. |
| `clearSession()` | Removes auth data from `localStorage` and resets `token` and `user` state. |
| `verifySession()` | Effect helper that validates an existing JWT against `GET /api/auth/me` on mount or token change; clears the session only on HTTP `401`/`403` responses (leaving aborted/transient network requests intact). |
| `login(credentials)` | Calls `loginUser`, persists the session, and returns the API response. |
| `register(payload)` | Calls `registerUser`, persists the session, and returns the API response. |
| `logout()` | Calls `clearSession()` to sign the user out. |
| `useAuth()` | Custom hook to consume `AuthContext`; throws if used outside `AuthProvider`. |

#### Services (`client/src/services/`)
| File | Function | Purpose |
| --- | --- | --- |
| `api.js` | `api` (Axios instance) | Preconfigured Axios client (`VITE_API_URL` or `/api`). Request interceptor attaches `Authorization: Bearer <token>`. Response interceptor clears session and redirects to `/login` on non-auth `401` responses. |
| `api.js` | `getErrorMessage(error, fallback)` | Extracts a user-friendly error message from Axios error responses. |
| `authService.js` | `registerUser(payload)` | Sends `POST /api/auth/register` and returns response data. |
| `authService.js` | `loginUser(payload)` | Sends `POST /api/auth/login` and returns response data. |
| `authService.js` | `fetchCurrentUser()` | Sends `GET /api/auth/me` to retrieve the authenticated user profile. |
| `applicationService.js` | `getApplications(params)` | Sends `GET /api/applications` with cleaned `search`, `status` (omits `'All'`), and `sort` query parameters. |
| `applicationService.js` | `getApplicationStats()` | Sends `GET /api/applications/stats` for dashboard metrics and recent applications. |
| `applicationService.js` | `getApplicationById(id)` | Sends `GET /api/applications/:id` for a single application record. |
| `applicationService.js` | `createApplication(payload)` | Sends `POST /api/applications` to create a new job application. |
| `applicationService.js` | `updateApplication(id, payload)` | Sends `PUT /api/applications/:id` to update an existing application. |
| `applicationService.js` | `deleteApplication(id)` | Sends `DELETE /api/applications/:id` to remove an application. |

#### Utilities (`client/src/utils/constants.js`)
| Symbol / Function | Purpose |
| --- | --- |
| `STATUS_OPTIONS` | Ordered array of the 5 valid statuses: `Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`. |
| `JOB_TYPES` | Valid job types: `Full-time`, `Internship`, `Part-time`. |
| `SORT_OPTIONS` | Dropdown options for `newest`, `oldest`, `company_asc`, and `company_desc`. |
| `STATUS_STYLES` | Color tokens (badge, dot, bar chart color, soft background, icon color) for each status. |
| `formatDate(dateValue)` | Formats ISO/Date values into readable UTC dates (e.g., `Dec 19, 2026`), returning `'—'` for invalid/empty dates. |
| `toDateInputValue(dateValue)` | Converts a date value to `YYYY-MM-DD` format for HTML date inputs (defaults to today). |

#### Components (`client/src/components/`)
| Component | Key Functions / Behavior |
| --- | --- |
| `ApplicationForm.jsx` | Shared Add/Edit form for all 8 fields. Contains `validate()` (checks required fields, status/job type enums, and `http`/`https` URL format), `handleChange()`, `handleSubmit()`, and `inputBase(hasError)`. |
| `ConfirmModal.jsx` | Accessible delete confirmation modal with Escape-key dismissal (`handleKey`), backdrop click dismissal, and loading state. |
| `EmptyState.jsx` | Empty view with optional `Clear Filters` button (`onReset`) and CTA link (`actionTo`). |
| `LoadingSpinner.jsx` | Centered loading indicator supporting inline and `fullScreen` modes. |
| `ProtectedRoute.jsx` | Guards private routes; displays a full-screen spinner while verifying session and redirects unauthenticated users to `/login`. |
| `StatCard.jsx` | Dashboard KPI card displaying title, value, icon, and subtitle. |
| `StatusBadge.jsx` | Color-coded status pill badge supporting `sm` and `md` sizes. |

#### Page-Level Helper & Handler Functions
| File | Functions |
| --- | --- |
| `LoginPage.jsx` | `handleChange(e)`, `handleSubmit(e)` |
| `RegisterPage.jsx` | `handleChange(e)`, `handleSubmit(e)` |
| `DashboardPage.jsx` | `CustomTooltip({ active, payload, label })`, `loadStats()` |
| `ApplicationsPage.jsx` | `fetchApplications()`, `handleResetFilters()`, `handleConfirmDelete()` |
| `AddApplicationPage.jsx` | `handleSubmit(payload)` |
| `ApplicationDetailPage.jsx` | `load()`, `handleDelete()` |
| `EditApplicationPage.jsx` | `load()`, `handleSubmit(payload)` |

---

### Backend Functions

#### Server & Database
| File | Function | Purpose |
| --- | --- | --- |
| `server/server.js` | `startServer()` | Loads `server/.env` via `path.join(__dirname, '.env')`, connects to MongoDB via `connectDB()`, and starts the Express HTTP server on `PORT` (default `5000`). Configures CORS (`CLIENT_URL`, plus `http://localhost:<port>` outside production), exposes `GET /api/health` inline, and mounts `/api/auth` and `/api/applications`. |
| `server/config/db.js` | `connectDB()` | Validates `process.env.MONGO_URI` and connects Mongoose with a 10-second server selection timeout. Retries once using public DNS (`8.8.8.8`, `1.1.1.1`) if a `mongodb+srv://` lookup hits `querySrv`/`queryTxt ECONNREFUSED`. |

#### Models (`server/models/`)
| File | Function / Hook | Purpose |
| --- | --- | --- |
| `User.js` | `hashPassword(next)` *(internal Mongoose `pre('save')` hook — not exported)* | Internal hook passed to `userSchema.pre('save', ...)` that hashes modified user passwords with `bcryptjs` (salt rounds: `10`) before saving. |
| `User.js` | `comparePassword(candidatePassword)` | Schema instance method that compares a plain-text login password against the stored bcrypt hash. |
| `Application.js` | `jobUrl` validator | Allows empty strings or validates that non-empty URLs use `http:` or `https:`. |

#### Middleware (`server/middleware/`)
| File | Function | Purpose |
| --- | --- | --- |
| `authMiddleware.js` | `protect(req, res, next)` | Extracts and verifies the `Bearer` JWT, loads the user (`-password`), attaches `req.user`, and returns `401` for missing, invalid, or expired tokens. |
| `errorMiddleware.js` | `notFound(req, res)` | Returns a JSON `404` response for unknown routes. |
| `errorMiddleware.js` | `errorHandler(err, req, res, next)` | Normalizes Mongoose `CastError` (`400`), `ValidationError` (`400`), duplicate key `11000` (`409`), malformed JSON (`400`), and server errors (`500`). |

#### Controllers (`server/controllers/`)
| File | Function | Purpose |
| --- | --- | --- |
| `authController.js` | `generateToken(userId)` | Signs a 7-day JWT containing `{ id: userId }` using `process.env.JWT_SECRET`. |
| `authController.js` | `formatUser(user)` | Returns sanitized user data (`id`, `name`, `email`, `createdAt`) without password. |
| `authController.js` | `register(req, res, next)` | Validates input, rejects duplicate emails (`409`), creates the hashed user, and returns `{ message, token, user }` (`201`). |
| `authController.js` | `login(req, res, next)` | Validates credentials, checks password with `comparePassword`, and returns `{ message, token, user }` (`200`). |
| `authController.js` | `getMe(req, res)` | Returns the sanitized profile of the currently authenticated user (`200`). |
| `applicationController.js` | `escapeRegex(str)` | Escapes special regular-expression characters before performing safe MongoDB regex search. |
| `applicationController.js` | `handleValidationErrors(req, res)` | Sends a formatted `400` response if `express-validator` reports errors. |
| `applicationController.js` | `getApplications(req, res, next)` | Queries user-scoped applications with optional combined `search` (company/position), `status` filter, and `sort` (`newest`, `oldest`, `company_asc`, `company_desc` with case-insensitive collation). |
| `applicationController.js` | `getApplicationStats(req, res, next)` | Runs a MongoDB `$match` + `$group` aggregation and fetches the 5 most recent applications to return `total`, `counts`, `statusBreakdown`, `respondedCount`, `responseRate`, and `recentApplications`. |
| `applicationController.js` | `getApplicationById(req, res, next)` | Validates ObjectId and returns a single user-owned application (`404` if missing or owned by another user). |
| `applicationController.js` | `createApplication(req, res, next)` | Validates request fields and creates a new application linked to `req.user._id` (`201`). |
| `applicationController.js` | `updateApplication(req, res, next)` | Validates ObjectId and fields, updates allowed properties on a user-owned application with `runValidators: true` (`200`). |
| `applicationController.js` | `deleteApplication(req, res, next)` | Validates ObjectId and deletes a user-owned application (`200`). |

#### Routes (`server/routes/`)
| File | Symbol / Validator | Purpose |
| --- | --- | --- |
| `authRoutes.js` | `registerValidation`, `loginValidation` | Express-validator chains for user registration and login payloads. |
| `applicationRoutes.js` | `isOptionalHttpUrl(value)` | Custom validator allowing empty values or valid `http://`/`https://` URLs. |
| `applicationRoutes.js` | `createValidation`, `updateValidation` | Express-validator chains for creating and updating job applications. Applies `router.use(protect)` to all routes and registers `/stats` before `/:id`. |

---

## Project Structure

```text
job_tracking/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── AddApplicationPage.jsx
│   │   │   ├── ApplicationDetailPage.jsx
│   │   │   ├── ApplicationsPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── EditApplicationPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── applicationService.js
│   │   │   └── authService.js
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   └── authController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   └── authRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── docs/
│   └── screenshots/
│       ├── add-application.png
│       ├── application-detail.png
│       ├── applications.png
│       ├── dashboard.png
│       ├── login.png
│       ├── mobile-applications.png
│       ├── mobile-dashboard.png
│       └── mobile-drawer.png
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js (v18+ recommended)
- npm
- A MongoDB Atlas cluster connection string (`mongodb+srv://...`)

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd job_tracking
```

### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` with your MongoDB Atlas credentials and a strong JWT secret:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/jobtrack?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_random_string
CLIENT_URL=http://localhost:5173
```

### 3. Frontend Setup

```bash
cd ../client
npm install
cp .env.example .env
```

By default, `client/.env` points to the local backend:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

Start both servers in separate terminals:

**Backend (development with nodemon):**
```bash
cd server
npm run dev
```
Or production start:
```bash
npm start
```
The API runs on `http://localhost:5000`.

**Frontend (Vite dev server):**
```bash
cd client
npm run dev
```
The app runs on `http://localhost:5173`.

**Production Frontend Build:**
```bash
cd client
npm run build
```

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Health Check
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Verify API server status |

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/auth/login` | Public | Login user (`email`, `password`) and return JWT |
| `GET` | `/auth/me` | Private | Get currently authenticated user |

### Applications (Requires `Authorization: Bearer <token>`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/applications` | Private | List user applications. Query params: `search`, `status`, `sort` (`newest`, `oldest`, `company_asc`, `company_desc`) |
| `GET` | `/applications/stats` | Private | Dashboard statistics: `total`, `counts` (per-status object), `statusBreakdown` (ordered chart array), `respondedCount`, `responseRate`, and `recentApplications` (latest 5) |
| `POST` | `/applications` | Private | Create a new job application |
| `GET` | `/applications/:id` | Private | Get a single application by ID (user-scoped) |
| `PUT` | `/applications/:id` | Private | Update an existing application by ID (user-scoped) |
| `DELETE` | `/applications/:id` | Private | Delete an application by ID (user-scoped) |

### Example Request (`POST /api/applications`)

```json
{
  "company": "Stripe",
  "position": "Full Stack Engineer",
  "status": "Interview",
  "appliedDate": "2026-12-15",
  "location": "Remote",
  "jobType": "Full-time",
  "jobUrl": "https://stripe.com/jobs",
  "notes": "Completed recruiter screen. Technical round next Tuesday."
}
```

---

## Security Notes

- Never commit `.env` files to version control (already excluded in `.gitignore`).
- Passwords are automatically hashed with `bcryptjs` via a Mongoose pre-save hook and excluded from queries by default (`select: false`).
- All application routes validate MongoDB ObjectIds, sanitize regex searches, and enforce ownership via `user: req.user._id`.

---

## Screenshots

### Authentication
![Login Page](docs/screenshots/login.png)

### Dashboard & Analytics
![Dashboard Overview](docs/screenshots/dashboard.png)

### Applications Management
![Applications List](docs/screenshots/applications.png)

### Add Application
![Add Application Form](docs/screenshots/add-application.png)

### Application Details
![Application Detail Page](docs/screenshots/application-detail.png)

### Mobile Responsive Views
| Mobile Dashboard | Mobile Navigation Drawer | Mobile Applications Cards |
| --- | --- | --- |
| ![Mobile Dashboard](docs/screenshots/mobile-dashboard.png) | ![Mobile Navigation Drawer](docs/screenshots/mobile-drawer.png) | ![Mobile Applications Cards](docs/screenshots/mobile-applications.png) |
