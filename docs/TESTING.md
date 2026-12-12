# Testing Documentation — FeedbackHub

## 1. Test Environment

- **OS:** Windows
- **Node.js:** v24.12.0
- **Backend Test Runner:** Jest `^29.7.0` + Supertest `^7.0.0`
- **Isolated Database:** `mongodb-memory-server` `^10.1.4` (MongoDB 7.0.24 running locally in-memory for tests)
- **Frontend Build Tool:** Vite `6.4.6`

---

## 2. Backend Automated Test Suites

Command executed:
```powershell
cd backend
npm test
```

Latest Execution Summary:
- **Test Suites:** 2 passed, 2 total (`tests/auth.test.js`, `tests/feedback.test.js`)
- **Tests:** 22 passed, 22 total
- **Duration:** 12.389 s

### A. Authentication & Permission Tests (`backend/tests/auth.test.js`)

| # | Test Case | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Register user & bcrypt password hashing (`POST /api/auth/register`) | Returns `201`, omits `password` in JSON, stores bcrypt hash (`$2...`) in MongoDB | Returned `201`, JSON omitted password, DB stored bcrypt hash | **PASS** |
| 2 | Reject duplicate email registration (`POST /api/auth/register`) | Returns `409` with duplicate-email message | Returned `409` (`An account with this email is already registered`) | **PASS** |
| 3 | Login with HTTP-only cookie & fetch `/api/auth/me` | Returns `200`, sets `HttpOnly` cookie `feedbackhub_token`, `/api/auth/me` returns user without password | Returned `200`, `HttpOnly` cookie set, `/api/auth/me` returned user | **PASS** |
| 4 | Reject invalid login credentials (`POST /api/auth/login`) | Returns `401` for wrong password and unknown email | Both returned `401` | **PASS** |
| 5 | Reject unauthenticated requests & expired JWT tokens | `401` on `/api/auth/me`, `/api/feedback`, `/api/feedback/stats`, `POST /api/feedback`, and expired token | All returned `401` (`Session expired` for expired JWT) | **PASS** |
| 6 | Logout clears authentication cookie (`POST /api/auth/logout`) | Returns `200` and subsequent `/api/auth/me` returns `401` | Returned `200`; subsequent `/api/auth/me` returned `401` | **PASS** |
| 7 | Shared feedback visibility across users & legacy records | User A and User B see all feedback (including legacy record without `userId`) and identical stats | Both received `count: 3` and matching `totalFeedback: 3` stats | **PASS** |
| 8 | Ownership enforcement on edit and delete | User B gets `403` on User A's feedback; legacy record without `userId` returns `403`; User A can edit & delete own feedback (`200`) | All unauthorized checks returned `403`; User A edit/delete returned `200` | **PASS** |

### B. Feedback REST API Tests (`backend/tests/feedback.test.js`)

| # | Test Case | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Backend health check (`GET /api/health`) | Returns `200`, `status: "ok"`, `database: "connected"` | Returned `200` with expected JSON fields | **PASS** |
| 2 | Create feedback successfully (`POST /api/feedback`) | Returns `201`, links `userId` to authenticated user | Returned `201` with `userId` matching logged-in user | **PASS** |
| 3 | Reject invalid email (`POST /api/feedback`) | Returns `400` with email validation message | Returned `400` | **PASS** |
| 4 | Reject missing fields (`POST /api/feedback`) | Returns `400` with required-fields error | Returned `400` | **PASS** |
| 5 | Reject invalid rating (`6`, `0`, `3.5`) | Returns `400` for out-of-range or decimal ratings | All 3 requests returned `400` | **PASS** |
| 6 | Retrieve all feedback (`GET /api/feedback`) | Returns `200` with all records (including legacy without `userId`) | Returned `200` with `count: 2` | **PASS** |
| 7 | Search feedback (`GET /api/feedback?search=...`) | Filters records by customer `name` or `email` | Returned matching record for both name and email | **PASS** |
| 8 | Filter feedback by rating (`GET /api/feedback?rating=5`) | Returns only feedback with `rating === 5` | Returned `200` with matching 5-star record | **PASS** |
| 9 | Retrieve feedback by ID (`GET /api/feedback/:id`) | Returns `200` with matching feedback document | Returned `200` | **PASS** |
| 10 | Update owned feedback (`PUT /api/feedback/:id`) | Returns `200` and saves updated fields in MongoDB | Returned `200` with updated email and rating | **PASS** |
| 11 | Delete owned feedback (`DELETE /api/feedback/:id`) | Returns `200` and removes document from MongoDB | Returned `200`; record removed | **PASS** |
| 12 | Handle invalid feedback ID (`GET`, `PUT`, `DELETE`) | Returns `400` with invalid ID message | All 3 requests returned `400` | **PASS** |
| 13 | Handle non-existing feedback ID (`GET`, `PUT`, `DELETE`) | Returns `404` with not-found message | All 3 requests returned `404` | **PASS** |
| 14 | Dashboard statistics (`GET /api/feedback/stats`) | Computes `totalFeedback`, `averageRating`, `fiveStarCount`, `lowRatingCount`, and `recentFeedback` across all records | Returned `200` with `totalFeedback: 4`, `averageRating: 3.3`, `fiveStarCount: 2`, `lowRatingCount: 2` | **PASS** |

---

## 3. Frontend Production Build Verification

Command executed:
```powershell
cd frontend
npm run build
```

Actual Result:
- **Status:** **PASS**
- Vite transformed 1,676 modules and built `frontend/dist/` in `6.30s` with 0 errors (`dist/index.html`, `dist/assets/index-lRG_d7FS.css`, `dist/assets/index-DYLbDs4v.js`).

---

## 4. End-to-End Live Verification

- Live HTTP verification against the running backend and Vite proxy should be executed whenever `backend/.env` is connected to your MongoDB Atlas cluster or local MongoDB instance (verify `/register`, `/login`, `/logout`, shared feedback visibility between two accounts, and `403`/hidden Edit-Delete controls for other users' feedback).
