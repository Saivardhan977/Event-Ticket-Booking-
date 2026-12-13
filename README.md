# Eventra — Event Ticket Booking System

A full-stack event discovery and ticket-booking SPA built for the TDD Event Ticket Booking kata. The app includes JWT authentication, role-based admin access, persistent SQLite storage, atomic ticket inventory updates, booking cancellation, event search/filtering, and a responsive React + Tailwind interface.

## Tech stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide icons
- **Backend:** Node.js, Express REST API
- **Database:** SQLite via better-sqlite3 (persistent local file; not in-memory)
- **Authentication:** bcrypt password hashing + JWT bearer tokens
- **Tests:** Node.js built-in test runner

## Requirements

- Node.js 20 or newer
- npm

## Run locally

From the repository root:

```bash
npm run install:all
```

Copy `backend/.env.example` to `backend/.env` and set a strong `JWT_SECRET`. On Windows, you can then double-click `START-WINDOWS.bat`. To start both applications from a terminal instead:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- Health check: http://localhost:4000/api/health

For separate terminals:

```bash
npm run dev --prefix backend
npm run dev --prefix frontend
```

Production frontend build:

```bash
npm run build
```

The SQLite database is created at `backend/data/events.sqlite` by default. Set `DATABASE_FILE` to change the location.

On first startup, the database is populated with 23 upcoming sample events across concert, conference, sports, theatre, food, arts, and wellness categories. Each sample includes a description, venue, ticket price, and event image, including IPL 2027 listings for Narendra Modi Stadium in Ahmedabad and Uppal in Hyderabad. Seeding is idempotent, and existing databases are migrated to add the description and image fields. Select **Event details** on a card to view the full listing and book tickets; category filters are generated from the events in the database.

## Admin account

Registration intentionally creates a regular user. To promote a user to admin for local assessment/demo use:

1. Register through the UI.
2. Stop the backend.
3. Open the SQLite database with a SQLite client.
4. Run:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

5. Restart the backend and sign in again to receive an admin JWT.

Admin users can publish events through **Add event**. The admin-only API also supports update, delete (when there is no booking history), and add seats.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/events` | Public | List upcoming events |
| GET | `/api/events/:id` | Public | Read event details |
| GET | `/api/events/search` | Public | Search/filter upcoming events |
| POST | `/api/events` | Admin | Create event |
| PUT | `/api/events/:id` | Admin | Update event |
| DELETE | `/api/events/:id` | Admin | Delete event without booking history |
| POST | `/api/events/:id/book` | Authenticated | Book tickets |
| POST | `/api/events/:id/add-seats` | Admin | Increase inventory |
| GET | `/api/bookings/me` | Authenticated | List own bookings |
| POST | `/api/bookings/:id/cancel` | Booking owner | Cancel booking |

Search query parameters: `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`.

## Business rules implemented

- Event codes are unique (case-insensitive) and normalized to uppercase.
- Ticket counts and seat additions must be positive integers.
- Booking checks event existence, start time, and inventory before modifying seats.
- Booking creation and seat decrement happen in one SQLite transaction.
- Booking total is snapshotted from the ticket price at booking time.
- A user can cancel only their own confirmed booking before the event begins.
- Cancellation and seat restoration happen atomically; repeat cancellation is rejected.
- Events in the past are excluded from discovery and cannot be booked.
- Passwords are hashed; protected routes require a valid JWT; admin routes check the role.

## Tests and test report

Run from the repository root:

```bash
npm test
```

The backend tests use a separate temporary SQLite database file and cover sample event data, registration and login, unique event codes, multi-field search, successful booking and price snapshots, invalid ticket counts, past-event rules, cancellation ownership, inventory restoration, and repeat cancellation. See the latest run in [docs/TEST-REPORT.md](./docs/TEST-REPORT.md).

## Screenshots

Captured from the running local application:

![Event discovery page](./docs/screenshots/discover.jpg)

![Registration form](./docs/screenshots/registration.jpg)

Capture additional My Bookings and Admin screens after setting up local accounts if they are needed for your submission.

## My AI Usage

**Tool used in this working session:** GitHub Copilot via Copilot SDK in VS Code.

Copilot was used to review the supplied rubric against the existing project, add sample IPL 2027 events for Ahmedabad and Hyderabad, extend backend tests for authentication, event-code uniqueness, search, booking, and cancellation rules, and clarify setup and test documentation. The developer should review and understand these changes and independently verify the project before submission.

**Reflection:** AI assistance helped quickly map the rubric to the codebase and identify missing test evidence. Its suggestions were checked against the application by running the backend tests and build. AI output is not a substitute for understanding the implementation, security trade-offs, or test results.

Update this section to include any other AI tools and sessions used to build the project; the current entry only describes Copilot use visible in this working session.

## AI conversation history

The assessment requires complete, unedited history exports for every AI session used on the project. See `prompts/README.md` for the status and do not replace raw exports with summaries. Add the exact exports from each tool before submission; redact only credentials, personal information, and local paths as permitted by the assessment.

## Git workflow (recommended)

Create a new public repository and make the first commit after receiving the assessment. To demonstrate TDD, use small commits such as:

1. `test: add failing booking inventory tests`
2. `feat: implement atomic ticket booking`
3. `test: cover cancellation ownership and repeat cancellation`
4. `feat: add JWT authentication and admin authorization`
5. `feat: build responsive event discovery SPA`
6. `docs: add setup guide and AI usage disclosure`

For commits where AI was used, append an accurate `Co-authored-by` trailer for the tool identity required by your organization. Do not invent a co-author email; verify the accepted GitHub noreply identity before using it.

## Deployment

The app is configured for local development. To publish it, deploy the backend with a persistent volume for the SQLite file (or migrate to managed PostgreSQL), configure `JWT_SECRET`, `CLIENT_ORIGIN`, and `DATABASE_FILE`, then deploy the frontend with `VITE_API_URL` pointing to the deployed backend's `/api` base URL. A live public URL is not created by this source bundle.
