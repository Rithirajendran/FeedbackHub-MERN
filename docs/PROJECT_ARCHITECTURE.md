# FeedbackHub — Project Architecture

## 1. High-Level Overview

FeedbackHub is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built to collect, view, search, filter, update, and delete customer feedback.

```text
+---------------------------+        HTTP / JSON (/api/*)        +-----------------------------+
|  React + Vite Frontend    |  <-------------------------------> |  Node.js + Express Backend  |
|  (http://localhost:5173)  |     Axios + Vite Dev Proxy         |  (http://localhost:5000)    |
+---------------------------+                                    +-----------------------------+
                                                                                |
                                                                                | Mongoose ODM
                                                                                v
                                                                 +-----------------------------+
                                                                 |       MongoDB Atlas         |
                                                                 |   (feedbacks collection)    |
                                                                 +-----------------------------+
```

---

## 2. Backend Architecture (`backend/`)

The backend uses **ES Modules** (`"type": "module"` in `backend/package.json`) and separates concerns into clear layers:

1. **`server.js` (Entry Point)**
   - Loads environment variables with `dotenv`.
   - Calls `connectDB()` to connect to MongoDB Atlas.
   - Starts the Express server on `process.env.PORT` (default `5000`).

2. **`app.js` (Express Application Setup)**
   - Configures `cors` (restricted to `CLIENT_URL`, defaulting to `http://localhost:5173`) and `express.json()`.
   - Exposes `GET /api/health` to report server and database connection status.
   - Mounts feedback routes at `/api/feedback`.
   - Attaches `notFound` and `errorHandler` middleware.
   - Exported separately from `server.js` so Supertest can test the API directly without starting a network port.

3. **`config/db.js` (Database Connection)**
   - Reads `process.env.MONGODB_URI`.
   - Connects via `mongoose.connect()` with a 10-second server selection timeout.
   - Logs connection host on success and safe error messages (no credentials) on failure.

4. **`models/Feedback.js` (Mongoose Schema)**
   - `name`: `String`, required, trimmed, 2–100 characters.
   - `email`: `String`, required, trimmed, lowercase, validated against an email regex.
   - `rating`: `Number`, required, integer between `1` and `5`.
   - `message`: `String`, required, trimmed, 10–1000 characters.
   - `timestamps: true`: Automatically manages `createdAt` and `updatedAt`.

5. **`routes/feedbackRoutes.js` (API Routing)**
   - Maps HTTP methods and URLs to controller functions.
   - Places `/stats` before `/:id` so Express does not treat `"stats"` as a feedback ID.

6. **`controllers/feedbackController.js` (Business Logic)**
   - `createFeedback`: Validates required fields and saves a new document.
   - `getAllFeedback`: Builds a MongoDB query for `search` (case-insensitive regex on `name` or `email`, with regex characters escaped) and `rating` (1–5), sorted newest-first.
   - `getFeedbackStats`: Runs a MongoDB aggregation pipeline (`$group` with `$sum`, `$avg`, `$cond`) to compute total feedback, average rating, 5-star count, and low-rating (1–2 stars) count, plus fetches the 5 most recent entries.
   - `getFeedbackById`, `updateFeedback`, `deleteFeedback`: Validate MongoDB ObjectIds (`mongoose.Types.ObjectId.isValid`), return `404` for missing records, and return consistent JSON.

7. **`middleware/errorMiddleware.js` (Centralized Error Handling)**
   - Converts Mongoose `CastError`, `ValidationError`, and JSON `SyntaxError` into `400 Bad Request` responses.
   - Returns safe generic messages for `500` errors so internal stack traces or database details are never leaked.

---

## 3. Frontend Architecture (`frontend/`)

The frontend is a React 19 single-page application built with **Vite** and **plain CSS** (`frontend/src/index.css`) using CSS custom properties for a consistent dark theme.

1. **`services/api.js` (API Layer)**
   - Creates a preconfigured Axios instance targeting `/api` (proxied to `http://localhost:5000` in development via `frontend/vite.config.js`).
   - Provides dedicated functions: `checkHealth`, `getFeedbackStats`, `getAllFeedback`, `getFeedbackById`, `createFeedback`, `updateFeedback`, `deleteFeedback`, and `getErrorMessage`.

2. **Layout & Navigation (`App.jsx`, `Sidebar.jsx`, `Header.jsx`)**
   - Uses `react-router-dom` with 3 routes:
     - `/` — Dashboard
     - `/submit` — Submit Feedback
     - `/feedback` — All Feedback
   - Responsive sidebar collapses into a slide-in drawer on tablet/mobile screens.
   - Top header displays the active page title and live backend API/database status.

3. **Reusable Components (`frontend/src/components/`)**
   - `StatCard.jsx`: Renders metric cards on the Dashboard.
   - `RatingStars.jsx`: Renders star ratings in both read-only and interactive selector modes.
   - `FeedbackForm.jsx`: Shared by both `SubmitFeedback` and the Edit modal in `FeedbackList`, performing client-side validation and disabling submission while saving.
   - `FeedbackTable.jsx`: Displays feedback records with edit and delete triggers.
   - `Loading.jsx`: Displays loading spinner state.

4. **Pages (`frontend/src/pages/`)**
   - `Dashboard.jsx`: Fetches and displays real statistics and recent reviews from `/api/feedback/stats`.
   - `SubmitFeedback.jsx`: Handles new feedback submission with success/error alerts.
   - `FeedbackList.jsx`: Provides debounced search, rating filter, clear filters, edit modal, and delete confirmation modal.
