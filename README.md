# FeedbackHub – Shared Customer Feedback Management System

A full-stack **MERN application** for collecting, viewing, and managing customer feedback. FeedbackHub uses MongoDB, Express.js, React.js, and Node.js, with secure account registration and login.

Authenticated users can submit feedback, view the shared feedback collection and dashboard statistics, and edit or delete only the feedback they created.

---

## Problem Statement

Businesses receive customer feedback from different channels, making it difficult to monitor customer satisfaction and identify low ratings.

FeedbackHub provides a centralized application where authenticated users can review shared feedback, view overall metrics, and manage their own submissions.

## Features

### 1. User Authentication

- Create an account with name, email, password, and password confirmation.
- Passwords are securely hashed using `bcryptjs`.
- Login uses a signed JWT stored in an HTTP-only cookie.
- Protected pages redirect unauthenticated users to the login page.
- Display the logged-in user's name.
- Support secure logout and session handling.

### 2. Shared Feedback and Permissions

- Authenticated users can view the shared feedback collection.
- All authenticated users can view the same dashboard statistics.
- Every authenticated user can submit feedback.
- Users can edit and delete only their own feedback.
- Ownership is checked by the backend API and reflected in the frontend.
- Older feedback records without a `userId` remain visible in read-only mode.

### 3. Dashboard

- Total feedback count.
- Average customer rating.
- Number of 5-star reviews.
- Number of low-rating reviews (1 or 2 stars).
- Recent feedback entries.

### 4. Feedback Management

- Submit feedback with customer name, email, rating (1–5), and message.
- View feedback in a table.
- Search by customer name or email.
- Filter feedback by star rating.
- Edit owned feedback.
- Delete owned feedback with confirmation.

---

## Technologies Used

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, React Router DOM, Axios, Lucide React, CSS |
| Backend | Node.js, Express.js |
| Authentication | bcryptjs, jsonwebtoken, cookie-parser, HTTP-only cookies |
| Database | MongoDB, Mongoose |
| Testing | Jest, Supertest, mongodb-memory-server |
| Version Control | Git, GitHub |

---

## Project Architecture

FeedbackHub follows a client-server architecture.

### Backend (`backend/`)

- `models/User.js` – Stores user name, normalized email, and hashed password.
- `models/Feedback.js` – Defines feedback data and validation.
- `controllers/authController.js` – Handles registration, login, logout, and current-user requests.
- `middleware/authMiddleware.js` – Verifies the JWT cookie and attaches the authenticated user to the request.
- `controllers/feedbackController.js` – Handles feedback creation, shared reads, statistics, updates, and deletion.
- `routes/` – Defines authentication and feedback API routes.
- `app.js` and `server.js` – Configure and start the Express application.

### Frontend (`frontend/src/`)

- `context/AuthContext.jsx` – Manages authentication state.
- `components/ProtectedRoute.jsx` – Protects authenticated application pages.
- `pages/` – Contains login, registration, dashboard, submit-feedback, and feedback-list pages.
- `services/api.js` – Centralizes frontend API requests.
- `components/` – Contains reusable UI components.

For more details, see [Project Architecture](docs/PROJECT_ARCHITECTURE.md).

---

## Folder Structure

```text
FeedbackHub-MERN/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   ├── screenshots/
│   │   ├── image-1.png
│   │   ├── image-2.png
│   │   ├── image-3.png
│   │   ├── image-4.png
│   │   ├── image-5.png
│   │   ├── image-6.png
│   │   ├── image-7.png
│   │   └── image.png
│   ├── CODE0_USAGE.md
│   ├── PROJECT_ARCHITECTURE.md
│   └── TESTING.md
│
├── .gitignore
└── README.md
```

---

## Requirements

Install the following before running the project:

- Node.js and npm.
- MongoDB Community Server running locally, or a MongoDB Atlas connection string.
- Git.

## Installation and Setup

### 1. Clone the repository

```powershell
git clone https://github.com/Rithirajendran/FeedbackHub-MERN.git
cd FeedbackHub-MERN
```

### 2. Install backend dependencies

```powershell
cd backend
npm install
```

### 3. Configure backend environment variables

Create `backend/.env` by copying the example file:

```powershell
Copy-Item .env.example .env
```

Open `backend/.env` and configure the values.

For a local MongoDB installation:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/feedbackhub
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

If you prefer MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

**Security Note:**

- Use a strong, private JWT secret.
- Never commit `.env` files, database credentials, or secrets to GitHub.
- The actual `backend/.env` should remain excluded by `.gitignore`.

### 4. Install frontend dependencies

Open another terminal in the project folder:

```powershell
cd frontend
npm install
```

---

## Run the Application

Make sure MongoDB is running before starting the backend.

### Terminal 1 – Backend

```powershell
cd backend
npm run dev
```

Backend API:

`http://localhost:5000`

### Terminal 2 – Frontend

```powershell
cd frontend
npm run dev
```

Open the application:

`http://localhost:5173`

The Vite development server proxies `/api` requests to the backend at `http://localhost:5000`.

---

## API Documentation

Base URL:

`http://localhost:5000/api`

### Health and Authentication Endpoints

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/health` | No | Check backend/database health |
| POST | `/auth/register` | No | Register a new user |
| POST | `/auth/login` | No | Authenticate user and set JWT cookie |
| POST | `/auth/logout` | No | Clear authentication cookie |
| GET | `/auth/me` | Yes | Get current authenticated user |

### Feedback Endpoints

All feedback endpoints below require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/feedback` | Create feedback for the logged-in user |
| GET | `/feedback` | Get all shared feedback |
| GET | `/feedback/stats` | Get shared dashboard statistics and recent feedback |
| GET | `/feedback/:id` | Get one feedback record |
| PUT | `/feedback/:id` | Update feedback (owner only) |
| DELETE | `/feedback/:id` | Delete feedback (owner only) |

The feedback list supports `search` and `rating` query parameters.

### Example Feedback Request

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "rating": 5,
  "message": "The service was helpful and easy to use."
}
```

---

## Testing

### Backend Automated Tests

From the `backend` directory, run:

```powershell
npm test
```

The test suites use `mongodb-memory-server` for isolated database testing.

### Frontend Production Build

From the `frontend` directory, run:

```powershell
npm run build
```

Check the actual command output to confirm whether the tests and build pass on the latest version.

For detailed test cases and recorded results, see [Testing Documentation](docs/TESTING.md).

---

## Screenshots

The following screenshots demonstrate the main features of the FeedbackHub application.

### 1. Login Page

![FeedbackHub Login Page](./docs/screenshots/image-1.png)

### 2. Create Account Page

![FeedbackHub Create Account Page](./docs/screenshots/image-2.png)

### 3. Dashboard

![FeedbackHub Dashboard](./docs/screenshots/image-3.png)

### 4. Submit Feedback Page

![FeedbackHub Submit Feedback Page](./docs/screenshots/image-4.png)

### 5. Feedback Form

![FeedbackHub Feedback Form](./docs/screenshots/image-5.png)

### 6. Feedback Management

![FeedbackHub Feedback Management](./docs/screenshots/image-6.png)

### 7. Shared Feedback List

![FeedbackHub Shared Feedback List](./docs/screenshots/image-7.png)

### 8. Application Screenshot

![FeedbackHub Application](./docs/screenshots/image.png)

---

## Demo Video

Add a short walkthrough video demonstrating:

1. User registration and login.
2. Dashboard statistics.
3. Submitting feedback.
4. Viewing shared feedback.
5. Editing and deleting owned feedback.
6. Logout and protected-page access.

**Demo Video Link:** Pending – add the video URL before submission.

---

## CodeZero (Code0) AI Usage

CodeZero was used through the VS Code extension for selected code-understanding and review activities.

The main implementation work was performed using Antigravity. CodeZero assistance, actual development prompts, independent verification, and outcomes are documented in:

[CodeZero Usage Documentation](docs/CODE0_USAGE.md)

Only genuine activities and completed verification results are documented.

---

## Known Limitations

- Search currently matches customer name and email; it does not search feedback message text.
- Pagination is not currently included.
- There is no separate administrator role.
- All authenticated users share read access, while edit and delete operations are restricted to the owner of each feedback record.

---

## GitHub Repository

**Project:** FeedbackHub – Shared Customer Feedback Management System

**GitHub:** https://github.com/Rithirajendran/FeedbackHub-MERN

---

## Author

Developed as a practical MERN stack application for the Frigga Cloud Labs Software Developer Intern assessment.