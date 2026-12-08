# EduTrack: Student Management System (MERN)

A full-stack Student Management System built with **React, Node.js, Express and MongoDB**.
It has JWT authentication, full CRUD for student records, marks and grades, search, pagination,
a dashboard with analytics, and a responsive dark navy and teal UI.

---

## 1. Features

**Frontend (React + Vite)**
- Login and registration screens with validation, a password-strength meter and a show/hide password toggle
- Dashboard with stat cards, a grade-distribution chart, top performers, subject averages and recent students
- Student registration form with dynamic subjects and marks, plus a live total, percentage, grade and pass/fail preview
- Student list with debounced search, status filter, sorting, page size and pagination (all kept in the URL)
- Student details page with a marks table, progress bars, grades and timestamps
- Edit page (PUT), one-click active/inactive toggle (PATCH) and delete with a confirmation dialog
- Success and error toast notifications, loading states, empty states and error states with retry
- Responsive layout: sidebar on desktop, slide-in drawer on tablet and mobile

**Backend (Express + Mongoose)**
- REST API: `GET`, `POST`, `PUT`, `PATCH` and `DELETE` for students, plus search, pagination and stats
- JWT authentication (`Authorization: Bearer <token>`) and role-based delete
- bcrypt password hashing. Accounts lock for 15 minutes after 5 failed logins.
- Request validation with `express-validator`, including field-level error messages
- Central error-handling middleware with correct HTTP status codes (400, 401, 403, 404, 409, 413, 423, 500)
- Security: `helmet`, a CORS whitelist, rate limiting, NoSQL-injection sanitising, protection against mass assignment, and a 100 kb body limit

---

## 2. Project structure

```
student-management-system/
├── package.json                  # root helper scripts (run both apps together)
├── postman/
│   └── Student-Management-API.postman_collection.json
├── backend/
│   ├── server.js                 # entry: connect DB, start server
│   ├── .env.example
│   └── src/
│       ├── app.js                # express app, security middleware, routes
│       ├── config/               # env.js (validated env vars), db.js (MongoDB)
│       ├── models/               # User.js, Student.js
│       ├── controllers/          # authController.js, studentController.js
│       ├── routes/               # authRoutes.js, studentRoutes.js
│       ├── middleware/           # auth.js (JWT), validate.js, sanitize.js, errorHandler.js, notFound.js
│       ├── validators/           # authValidators.js, studentValidators.js
│       ├── utils/                # ApiError.js, asyncHandler.js, grades.js
│       └── seed/seed.js          # optional demo data
└── frontend/
    ├── index.html
    ├── vite.config.js            # dev proxy /api -> http://localhost:5000
    ├── .env.example
    └── src/
        ├── main.jsx, App.jsx, index.css
        ├── services/             # api.js (axios + JWT), authService.js, studentService.js
        ├── context/              # AuthContext.jsx, ToastContext.jsx
        ├── components/           # Layout, Sidebar, Topbar, StudentForm, Pagination, ConfirmModal, ...
        ├── pages/                # Login, Register, Dashboard, StudentsList, AddStudent, EditStudent, StudentDetails, NotFound
        └── utils/format.js       # grade and formatting helpers
```

---

## 3. Prerequisites

| Tool | Version | Download |
|---|---|---|
| Node.js | 18 or newer (LTS recommended) | https://nodejs.org |
| MongoDB | Local Community Server 6+ **or** a free MongoDB Atlas cluster | https://www.mongodb.com/try/download/community |
| VS Code | Latest | https://code.visualstudio.com |
| Postman | Optional, for API testing | https://www.postman.com/downloads |

Check your installs:
```bash
node -v
npm -v
```

---

## 4. Setup and run (VS Code)

1. **Open the folder.** In VS Code, choose *File → Open Folder* and select `student-management-system`. Then open a terminal with *Terminal → New Terminal*.

2. **Install dependencies** for the root, backend and frontend:
   ```bash
   npm run install:all
   ```

3. **Create the backend `.env` file.**
   ```bash
   # macOS / Linux
   cp backend/.env.example backend/.env
   # Windows (PowerShell)
   Copy-Item backend/.env.example backend/.env
   ```
   Open `backend/.env` and set:
   - `MONGO_URI`: keep `mongodb://127.0.0.1:27017/student_management` for a local MongoDB, or paste your Atlas connection string.
   - `JWT_SECRET`: a long random string. Generate one with:
     ```bash
     node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
     ```

   The frontend `.env` is optional because the defaults work locally. To create it anyway: `cp frontend/.env.example frontend/.env`.

4. **Start MongoDB.** Skip this step if you use Atlas.
   - Windows: MongoDB usually runs as a service automatically. Otherwise, run `net start MongoDB`.
   - macOS (Homebrew): `brew services start mongodb-community`
   - Linux: `sudo systemctl start mongod`

5. **Optional: load demo data** (a demo admin account and 24 students):
   ```bash
   npm run seed
   ```
   Demo login: **admin@college.edu / Admin@123**

6. **Run both apps:**
   ```bash
   npm run dev
   ```
   - API: http://localhost:5000 (health check: http://localhost:5000/api/health)
   - Website: **http://localhost:5173**

   To run the apps separately instead, use two terminals: `cd backend && npm run dev` in one and `cd frontend && npm run dev` in the other.

7. Open http://localhost:5173, then **register** an account or log in with the demo account.

### How the frontend talks to the backend
React calls `/api/...` through `src/services/api.js` (axios). In development, Vite's proxy (`vite.config.js`) forwards `/api` to `http://localhost:5000`, so the frontend and backend share one origin. After login, the JWT is stored and attached to every request as `Authorization: Bearer <token>`. If the server returns `401`, the app logs the user out automatically.

### Production build
```bash
npm run build                    # creates frontend/dist
cd backend && NODE_ENV=production npm start
```
If the API runs on a different domain, set `VITE_API_URL=https://your-api.com/api` before you build, and add the site's URL to `CLIENT_URL` in `backend/.env`.

---

## 5. Data models

**Student**
| Field | Type | Notes |
|---|---|---|
| name | String | required, 2–100 chars |
| rollNumber | String | required, unique, stored uppercase |
| email | String | required, unique, lowercase |
| phone | String | optional |
| course | String | required |
| semester | Number | required, 1–12 |
| subjects | `[{ name, marks }]` | marks 0–100, at most 15 subjects, unique names |
| enrollmentDate | Date | defaults to today |
| isActive | Boolean | defaults to `true` |
| createdBy | ObjectId → User | set from the JWT |
| createdAt / updatedAt | Date | automatic timestamps |
| *totalMarks, maxMarks, percentage, grade, result* | virtuals | computed from the marks and included in JSON |

Grading scale: A+ ≥ 90, A ≥ 80, B+ ≥ 70, B ≥ 60, C ≥ 50, D ≥ 40, F < 40. A student passes when every subject is ≥ 40.

**User:** `name`, `email` (unique), `passwordHash` (bcrypt, never returned), `role` (`admin` | `staff`), `lastLogin`, `loginCount`, `passwordChangedAt`, `failedLoginAttempts`, `lockUntil`, timestamps.

---

## 6. API reference

Base URL: `http://localhost:5000/api`. Every `/students` route needs `Authorization: Bearer <token>`.

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/health` | Server and database status | 200 |
| POST | `/auth/register` | `{ name, email, password }` → `{ user, token }` | 201 |
| POST | `/auth/login` | `{ email, password }` → `{ user, token }` | 200 |
| GET | `/auth/me` | Current user | 200 |
| GET | `/students` | List with `?search=&page=&limit=&status=&sort=` | 200 |
| GET | `/students/stats` | Dashboard statistics | 200 |
| GET | `/students/:id` | Single student | 200 |
| POST | `/students` | Create a student | 201 |
| PUT | `/students/:id` | Full update (all fields required) | 200 |
| PATCH | `/students/:id` | Partial update (any subset of fields) | 200 |
| DELETE | `/students/:id` | Delete a student (admin role) | 200 |

**List query parameters**
- `search`: matches name, roll number or email (case-insensitive)
- `page` (default 1), `limit` (default 10, max 100)
- `status`: `all` | `active` | `inactive`
- `sort`: `name`, `-name`, `rollNumber`, `-rollNumber`, `createdAt`, `-createdAt`, `enrollmentDate`, `-enrollmentDate`

**List response**
```json
{
  "success": true,
  "count": 10,
  "pagination": { "page": 1, "limit": 10, "total": 24, "totalPages": 3, "hasNextPage": true, "hasPrevPage": false },
  "data": [ { "_id": "...", "name": "Ananya Sharma", "percentage": 86.33, "grade": "A", "...": "..." } ]
}
```

**Error response**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [ { "field": "email", "message": "Please provide a valid email" } ]
}
```

| Code | When |
|---|---|
| 400 | Validation failed, invalid ID or malformed JSON |
| 401 | Missing, invalid or expired token, or wrong credentials |
| 403 | Role not allowed, or CORS origin blocked |
| 404 | Student or route not found |
| 409 | Duplicate email or roll number |
| 423 | Account temporarily locked after 5 failed logins |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error |

---

## 7. Testing the API with Postman

1. Start the backend (`npm run dev`) and make sure http://localhost:5000/api/health returns `"database": "connected"`.
2. In Postman, choose **Import** and select `postman/Student-Management-API.postman_collection.json`.
3. Open the collection's **Variables** tab. `baseUrl` is already `http://localhost:5000/api`.
4. Run **Auth → Register**. If the account already exists you'll get a 409; run **Auth → Login** instead. A test script **saves the JWT into the `token` variable automatically**, and every other request uses it through *Authorization → Bearer Token*.
5. Run **Students → Create student**. The new `_id` is saved into `studentId`.
6. Run the rest in order: Get all, Search + paginate, Stats, Get by ID, PUT, PATCH, Delete.
7. The **Error cases** folder demonstrates 401, 400, 404 and 409 responses.
8. To run everything at once: right-click the collection → **Run collection**. Each request includes a status-code test.

**Testing manually without the collection**
- Method `POST`, URL `http://localhost:5000/api/auth/login`
- *Body → raw → JSON*: `{ "email": "admin@college.edu", "password": "Admin@123" }`
- Copy `data.token` from the response.
- For student requests, open *Authorization → Type: Bearer Token* and paste the token.
- Example create body:
  ```json
  {
    "name": "Ananya Sharma",
    "rollNumber": "24CS101",
    "email": "ananya.sharma@college.edu",
    "phone": "+91 98765 43210",
    "course": "B.Tech Computer Science",
    "semester": 3,
    "enrollmentDate": "2024-07-15",
    "isActive": true,
    "subjects": [
      { "name": "Data Structures", "marks": 88 },
      { "name": "DBMS", "marks": 92 }
    ]
  }
  ```

---

## 8. Security practices used

- Passwords are hashed with bcrypt (12 rounds by default) and never returned by the API (`select: false` plus a toJSON transform).
- JWTs are signed with HS256 and a secret from `.env`, with expiry. A token is rejected if the user was deleted or changed their password after it was issued.
- Login gives the same error for an unknown email and a wrong password, so attackers can't tell which emails exist. Accounts lock for 15 minutes after 5 failed attempts.
- Rate limiting applies to all of `/api`, with a stricter limit on `/auth/login` and `/auth/register`.
- `helmet` sets secure HTTP headers. CORS only allows the origins listed in `CLIENT_URL`.
- Input is validated and sanitised. Keys starting with `$` or containing `.` are stripped to block NoSQL operator injection, and search text is regex-escaped.
- Only whitelisted student fields can be written, which prevents mass assignment.
- Stack traces are hidden in production. Secrets stay in `.env`, which is git-ignored.

> For a college demo, the JWT is kept in `localStorage` to keep things simple. In a production app you would typically use short-lived tokens in httpOnly cookies, with refresh tokens.

---

## 9. Troubleshooting

| Problem | Fix |
|---|---|
| `MongoDB connection failed` | Start MongoDB, or check `MONGO_URI`. For Atlas, add your IP under *Network Access*. |
| `Missing required environment variable` | Create `backend/.env` from `.env.example`. |
| Frontend shows "Cannot reach the server" | The backend isn't running on port 5000. Check the API terminal. |
| `EADDRINUSE: 5000` | Another app is using port 5000. Change `PORT` in `backend/.env` and `VITE_PROXY_TARGET` in `frontend/.env`. |
| 409 on register | That email is already registered. Log in instead. |
| 423 on login | Too many failed attempts. Wait 15 minutes. |
