# FeedbackHub -- Shared Customer Feedback Management System

A full-stack **MERN application** for collecting, viewing, and managing
customer feedback. FeedbackHub uses MongoDB, Express.js, React.js, and
Node.js, with secure account registration and login.

Authenticated users can submit feedback, view the shared feedback
collection and dashboard statistics, and edit or delete only the
feedback they created.

------------------------------------------------------------------------

## Problem Statement

Businesses receive customer feedback from different channels, making it
difficult to monitor customer satisfaction and identify low ratings.
FeedbackHub provides a centralized application where authenticated users
can review shared feedback, view overall metrics, and manage their own
submissions.

## Features

### User Authentication

-   Create an account with name, email, password, and password
    confirmation.
-   Passwords are hashed using `bcryptjs`.
-   Login uses a signed JWT stored in an HTTP-only cookie.
-   Protected pages redirect unauthenticated users to the login page.
-   The application displays the logged-in user's name and supports
    logout.

### Shared Feedback and Permissions

-   Authenticated users can view the shared feedback collection.
-   All authenticated users can view the dashboard statistics.
-   Every authenticated user can submit feedback.
-   Users can edit and delete only their own feedback.
-   Ownership is checked by the backend API as well as reflected in the
    frontend.
-   Older feedback records without a `userId` remain visible in
    read-only mode.

### Dashboard

-   Total feedback count.
-   Average rating.
-   Number of 5-star reviews.
-   Number of low-rating reviews (1 or 2 stars).
-   Recent feedback entries.

### Feedback Management

-   Submit feedback with customer name, email, rating (1--5), and
    message.
-   View feedback in a table.
-   Search by customer name or email.
-   Filter by star rating.
-   Edit owned feedback and delete owned feedback with confirmation.

------------------------------------------------------------------------

## Technologies Used

  -----------------------------------------------------------------------
  Layer                               Technologies
  ----------------------------------- -----------------------------------
  Frontend                            React, Vite, React Router DOM,
                                      Axios, Lucide React, CSS

  Backend                             Node.js, Express.js

  Authentication                      bcryptjs, jsonwebtoken,
                                      cookie-parser, HTTP-only cookies

  Database                            MongoDB, Mongoose

  Testing                             Jest, Supertest,
                                      mongodb-memory-server
  -----------------------------------------------------------------------

## Architecture

FeedbackHub uses a client-server architecture.

### Backend (`backend/`)

-   `models/User.js` -- stores user name, normalized email, and hashed
    password.
-   `models/Feedback.js` -- defines the feedback data model and
    validation.
-   `controllers/authController.js` -- handles registration, login,
    logout, and current-user requests.
-   `middleware/authMiddleware.js` -- verifies the JWT cookie and
    attaches the authenticated user to the request.
-   `controllers/feedbackController.js` -- handles feedback creation,
    shared reads, statistics, updates, and deletion.
-   `routes/` -- defines authentication and feedback API routes.
-   `app.js` and `server.js` -- configure and start the Express
    application.

### Frontend (`frontend/src/`)

-   `context/AuthContext.jsx` -- manages the current authentication
    state.
-   `components/ProtectedRoute.jsx` -- protects authenticated
    application pages.
-   `pages/` -- contains the login, registration, dashboard,
    submit-feedback, and feedback-list pages.
-   `services/api.js` -- centralizes frontend API requests.

For more details, see
[`docs/PROJECT_ARCHITECTURE.md`](docs/PROJECT_ARCHITECTURE.md).

## Folder Structure

``` text
FeedbackHub-MERN/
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
├── docs/
│   ├── CODE0_USAGE.md
│   ├── PROJECT_ARCHITECTURE.md
│   └── TESTING.md
├── .gitignore
└── README.md
```

------------------------------------------------------------------------

## Requirements

Install the following before running the project:

-   Node.js and npm.
-   MongoDB Community Server running locally, or a MongoDB Atlas
    connection string.
-   Git.

## Installation and Setup

### 1. Clone the repository

``` powershell
git clone https://github.com/Rithirajendran/FeedbackHub-MERN.git
cd FeedbackHub-MERN
```

### 2. Install backend dependencies

``` powershell
cd backend
npm install
```

### 3. Configure backend environment variables

Create `backend/.env` by copying the example file:

``` powershell
Copy-Item .env.example .env
```

Open `backend/.env` and configure the values. For a local MongoDB
installation, use:

``` env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/feedbackhub
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

If you prefer MongoDB Atlas, replace `MONGODB_URI` with your Atlas
connection string.

**Security:** Use a strong, private JWT secret. Never commit `.env`
files, database credentials, or secrets to GitHub. The actual
`backend/.env` should remain excluded by `.gitignore`.

### 4. Install frontend dependencies

Open a second terminal in the project folder:

``` powershell
cd frontend
npm install
```

------------------------------------------------------------------------

## Run the Application

Make sure MongoDB is running before starting the backend.

### Terminal 1 -- Backend

``` powershell
cd backend
npm run dev
```

The backend API is available at:

`http://localhost:5000`

### Terminal 2 -- Frontend

``` powershell
cd frontend
npm run dev
```

Open the frontend at:

`http://localhost:5173`

The Vite development server proxies `/api` requests to the backend at
`http://localhost:5000`.

------------------------------------------------------------------------

## API Endpoints

Base URL: `http://localhost:5000/api`

### Health and Authentication

  Method   Endpoint           Authentication   Purpose
  -------- ------------------ ---------------- ---------------------------------
  GET      `/health`          No               Check backend/database health
  POST     `/auth/register`   No               Register a user
  POST     `/auth/login`      No               Log in and set the JWT cookie
  POST     `/auth/logout`     No               Clear the authentication cookie
  GET      `/auth/me`         Yes              Get the current user's profile

### Feedback

All feedback endpoints below require authentication.

  -----------------------------------------------------------------------
  Method                  Endpoint                Purpose
  ----------------------- ----------------------- -----------------------
  POST                    `/feedback`             Create feedback for the
                                                  logged-in user

  GET                     `/feedback`             Get shared feedback;
                                                  supports `search` and
                                                  `rating` query
                                                  parameters

  GET                     `/feedback/stats`       Get shared dashboard
                                                  statistics and recent
                                                  feedback

  GET                     `/feedback/:id`         Get one feedback record

  PUT                     `/feedback/:id`         Update feedback; owner
                                                  only

  DELETE                  `/feedback/:id`         Delete feedback; owner
                                                  only
  -----------------------------------------------------------------------

### Example feedback request

``` json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "rating": 5,
  "message": "The service was helpful and easy to use."
}
```

------------------------------------------------------------------------

## Testing

### Backend automated tests

From the `backend` directory, run:

``` powershell
npm test
```

The test suites are designed to use `mongodb-memory-server` for isolated
database testing.

### Frontend production build

From the `frontend` directory, run:

``` powershell
npm run build
```

Record the actual results after running these commands. Do not describe
a test or build as passing unless it has been run successfully on the
current version of the project.

See [`docs/TESTING.md`](docs/TESTING.md) for the test cases and recorded
results.

------------------------------------------------------------------------

## Screenshots

Add screenshots of the running application to a `docs/screenshots/`
folder and update the paths below:

  Screen                 Suggested file
  ---------------------- ----------------------------------------
  Login                  `![alt text](image-1.png)`
  Create Account         `![alt text](image-2.png)`
  Dashboard              `![alt text](image-3.png)`
  Submit Feedback        `![![alt text](image-5.png)](image-4.png)`
  Shared Feedback List   `<img width="959" height="533" alt="image" src="https://github.com/user-attachments/assets/5b4e276a-3be8-42f4-8b1e-f492f2cf85cc" />
`

## Demo Video

Add a link to a short walkthrough video demonstrating registration,
login, shared feedback visibility, submitting feedback, ownership
restrictions, and logout.

**Demo link:** Pending -- add the video URL before submission.

------------------------------------------------------------------------

## CodeZero (Code0) Usage

CodeZero was used through the VS Code extension for selected
code-understanding and review activities. The main implementation work
was performed using Antigravity. The actual CodeZero prompts,
assistance, independent checks, and outcomes are documented in
[`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md).

Only include activities and verification results that were genuinely
completed.

## Known Limitations

-   Search currently matches customer name and email; it does not search
    feedback message text.
-   Pagination is not currently included.
-   There is no separate administrator role. Authenticated users share
    read access, while edit and delete operations are restricted to the
    owner of each feedback record.

------------------------------------------------------------------------

## Repository

GitHub: https://github.com/Rithirajendran/FeedbackHub-MERN
