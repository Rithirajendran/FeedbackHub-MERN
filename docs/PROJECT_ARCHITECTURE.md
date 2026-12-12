# FeedbackHub — Project Architecture

## 1. High-Level Overview

FeedbackHub is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built as a shared feedback platform with JWT cookie authentication. Every authenticated user can view all feedback and dashboard statistics, submit new feedback, and edit or delete only the feedback they created.

```text
+---------------------------+     HTTP / JSON + HTTP-only Cookie     +-----------------------------+
|  React + Vite Frontend    |  <-----------------------------------> |  Node.js + Express Backend  |
|  (http://localhost:5173)  |     Axios (withCredentials: true)      |  (http://localhost:5000)    |
+---------------------------+                                        +-----------------------------+
                                                                                    |
                                                                                    | Mongoose ODM
                                                                                    v
                                                                     +-----------------------------+
                                                                     |       MongoDB Atlas         |
                                                                     |  (users & feedbacks cols)   |
                                                                     +-----------------------------+
```

---

## 2. Backend Architecture (`backend/`)

The backend uses **ES Modules** (`"type": "module"` in `backend/package.json`) and separates concerns into clear layers:

1. **`server.js` (Entry Point)**
   - Loads environment variables with `dotenv`.
   - Calls `connectDB()` to connect to MongoDB.
   - Starts the Express server on `process.env.PORT` (default `5000`).

2. **`app.js` (Express Application Setup)**
   - Configures `cors` with `origin: process.env.CLIENT_URL || 'http://localhost:5173'` and `credentials: true`.
   - Registers `express.json()` and `cookieParser()`.
   - Exposes `GET /api/health` to report server and database connection status.
   - Mounts `/api/auth` (`authRoutes.js`) and `/api/feedback` (`feedbackRoutes.js`).
   - Attaches `notFound` and `errorHandler` middleware.

3. **`config/db.js` & `utils/dbCheck.js`**
   - Connects via `mongoose.connect(process.env.MONGODB_URI)` and checks database readiness cleanly before queries execute.

4. **`models/User.js` & `models/Feedback.js` (Mongoose Schemas)**
   - **`User`:** `name`, unique lowercase `email`, `password` (`select: false`, hashed via `bcryptjs` in a `pre('save')` hook, verified via `comparePassword`), and `timestamps: true`. `toJSON` strips `password` and `__v`.
   - **`Feedback`:** `name`, `email`, `rating` (integer 1–5), `message`, optional `userId` (`ObjectId` ref to `User`, defaulting to `null` for legacy records), and `timestamps: true`.

5. **`middleware/authMiddleware.js` (`protect`)**
   - Reads the JWT from the HTTP-only cookie `feedbackhub_token` (or `Authorization: Bearer` header).
   - Verifies the token with `process.env.JWT_SECRET`, returning `401` on missing, expired, or invalid tokens, and attaches the authenticated user to `req.user`.

6. **`controllers/authController.js` & `controllers/feedbackController.js`**
   - **Auth:** `registerUser`, `loginUser` (sets HTTP-only cookie), `logoutUser` (clears cookie), `getCurrentUser`.
   - **Feedback:**
     - `createFeedback`: Saves feedback with `userId: req.user._id`.
     - `getAllFeedback` & `getFeedbackStats`: Return shared feedback and aggregate stats across **all** feedback documents (not filtered by `req.user._id`), including legacy records without `userId`.
     - `updateFeedback` & `deleteFeedback`: Enforce `feedback.userId && feedback.userId.toString() === req.user._id.toString()`, returning `403 Forbidden` otherwise.

7. **`middleware/errorMiddleware.js`**
   - Handles Mongoose `CastError` (`400`), `ValidationError` (`400`), duplicate key `11000` (`409`), malformed JSON (`400`), and safe `500` errors without leaking internal details.

---

## 3. Frontend Architecture (`frontend/`)

1. **`services/api.js` (API Layer)**
   - Configures Axios with `baseURL: '/api'` and `withCredentials: true`.
   - Dispatches a `feedbackhub:unauthorized` window event if any non-auth request receives `401` so expired sessions redirect cleanly to `/login`.

2. **`context/AuthContext.jsx` & `components/ProtectedRoute.jsx`**
   - Checks `/api/auth/me` on app load and provides `user`, `authLoading`, `sessionExpiredMessage`, `register`, `login`, and `logout`.
   - `ProtectedRoute` renders a loading indicator while checking session state and redirects unauthenticated users to `/login`.

3. **Pages & Components**
   - Public pages: `Login.jsx` (`/login`) and `Register.jsx` (`/register`).
   - Protected pages inside `ProtectedLayout`: `Dashboard.jsx` (`/`), `SubmitFeedback.jsx` (`/submit`), and `FeedbackList.jsx` (`/feedback`).
   - `Header.jsx` displays the logged-in user's name and a `Logout` button.
   - `FeedbackTable.jsx` hides Edit and Delete buttons for feedback owned by other users or legacy records without `userId`, displaying a `View only` badge instead.
