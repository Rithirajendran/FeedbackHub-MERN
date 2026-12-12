# FeedbackHub-MERN

A clean, full-stack **Customer Feedback Management System** built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). FeedbackHub lets customers submit reviews and allows administrators to view live statistics, search, filter, edit, and delete feedback in one centralized dark-themed dashboard.

---

## Problem Statement

Businesses collect customer feedback from many channels, making it hard to track overall satisfaction or respond quickly to low ratings. **FeedbackHub** solves this by providing a focused, easy-to-use web application backed by MongoDB where every review is validated, stored, summarized into key dashboard metrics, and managed through a clean REST API.

---

## Features

- **Dashboard Overview**
  - Displays total feedback count, average customer rating, 5-star review count, and low-rating (1 or 2 stars) review count.
  - Shows recent feedback entries fetched directly from MongoDB via `/api/feedback/stats`.
- **Submit Feedback**
  - Validated form with customer name, email address, 1–5 star rating selector, and feedback message (with character counter).
  - Prevents duplicate submissions while saving and shows clear success/error alerts.
- **View All Feedback**
  - Clean responsive table displaying customer name, email, star rating, message, and submission date.
  - Includes loading, error, and empty states.
- **Search & Filter**
  - Search feedback by customer name or email address via backend query parameters.
  - Filter feedback by star rating (1 to 5 stars) and reset with **Clear Filters**.
- **Edit Feedback**
  - Pre-filled modal form with full client-side and server-side validation, saving updates to MongoDB.
- **Delete Feedback**
  - In-app confirmation modal before deleting a record from MongoDB and updating the UI.

---

## Technologies Used

- **Frontend:** React.js (Vite), React Router DOM, Axios, Lucide React Icons, Plain CSS
- **Backend:** Node.js, Express.js (ES Modules)
- **Database:** MongoDB Atlas with Mongoose ODM
- **Testing:** Jest, Supertest, `mongodb-memory-server`

---

## Project Architecture

FeedbackHub follows a decoupled client-server architecture:
- The **React + Vite frontend** handles routing, form validation, and UI state, communicating exclusively through `frontend/src/services/api.js` (Axios).
- The **Express backend** exposes RESTful endpoints under `/api`, validates payloads using controller checks and Mongoose schemas, and returns standardized JSON responses via centralized error middleware.
- **MongoDB Atlas** persists all feedback documents and computes dashboard metrics using MongoDB aggregation pipelines.

For a deeper walkthrough, see [docs/PROJECT_ARCHITECTURE.md](docs/PROJECT_ARCHITECTURE.md).

---

## Folder Structure

```text
FeedbackHub/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── feedbackController.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── models/
│   │   └── Feedback.js
│   ├── routes/
│   │   └── feedbackRoutes.js
│   ├── tests/
│   │   └── feedback.test.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FeedbackForm.jsx
│   │   │   ├── FeedbackTable.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── RatingStars.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── StatCard.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── FeedbackList.jsx
│   │   │   └── SubmitFeedback.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── CODE0_USAGE.md
│   ├── PROJECT_ARCHITECTURE.md
│   └── TESTING.md
├── .gitignore
└── README.md
```

---

## Installation Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/FeedbackHub-MERN.git
   cd FeedbackHub-MERN
   ```

2. **Install backend dependencies**
   ```powershell
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```powershell
   cd ..\frontend
   npm install
   ```

---

## Environment Configuration

Create a `backend/.env` file by copying `backend/.env.example`:

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env` and add your MongoDB Atlas connection string:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/feedbackhub?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

> **Security Note:** Never commit `backend/.env` or real MongoDB credentials to GitHub. It is already listed in `.gitignore`.

---

## How to Run Frontend and Backend

Open **two separate terminals** in Windows PowerShell:

### Terminal 1 — Backend Server
```powershell
cd c:\Users\rithi\Downloads\FeedbackHub\backend
npm run dev
```
The backend API runs at `http://localhost:5000`.

### Terminal 2 — Frontend App
```powershell
cd c:\Users\rithi\Downloads\FeedbackHub\frontend
npm run dev
```
The React application runs at `http://localhost:5173` and automatically proxies `/api/*` requests to `http://localhost:5000`.

---

## API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Check backend and database status | `200 OK` |
| `POST` | `/api/feedback` | Create a new feedback record | `201 Created` |
| `GET` | `/api/feedback` | Get all feedback (supports `?search=` and `?rating=1..5`) | `200 OK` |
| `GET` | `/api/feedback/stats` | Get dashboard statistics and recent 5 reviews | `200 OK` |
| `GET` | `/api/feedback/:id` | Get a single feedback record by ID | `200 OK` |
| `PUT` | `/api/feedback/:id` | Update an existing feedback record | `200 OK` |
| `DELETE` | `/api/feedback/:id` | Delete a feedback record | `200 OK` |

### Example `POST /api/feedback` Request Body
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "rating": 5,
  "message": "Fast support and very clean feedback portal."
}
```

### Example Error Response (`400 Bad Request` / `404 Not Found`)
```json
{
  "success": false,
  "message": "Please provide a valid email address"
}
```

---

## Testing Instructions

### Backend Automated Tests (Jest + Supertest)
The backend test suite uses an isolated in-memory MongoDB instance (`mongodb-memory-server`), so it does not modify your MongoDB Atlas database.

```powershell
cd backend
npm test
```

### Frontend Production Build
```powershell
cd frontend
npm run build
```

See [docs/TESTING.md](docs/TESTING.md) for the complete test case table and results.

---

## Screenshots

> Add screenshots of your running application here before final GitHub submission:
- Dashboard Overview (`docs/screenshots/dashboard.png`)
- Submit Feedback Form (`docs/screenshots/submit-feedback.png`)
- All Feedback with Search/Filter (`docs/screenshots/all-feedback.png`)

---

## Demo Video

> Add your walkthrough demo video link here:
- `[Demo Video Link Pending]`

---

## CodeZero AI Development Experience

Genuine development activities performed with the **CodeZero (Code0)** VS Code extension are documented in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md).

---

## Known Limitations

- Designed as a focused internal/customer feedback portal without user authentication or role-based access control.
- Search matches customer `name` and `email` (does not search inside `message` text).
- Pagination is not included since the application is intentionally kept small and focused.
