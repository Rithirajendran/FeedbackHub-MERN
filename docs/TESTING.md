# Testing Documentation — FeedbackHub

## 1. Test Environment

- **OS:** Windows
- **Node.js:** v24.12.0
- **Backend Test Runner:** Jest `^29.7.0` + Supertest `^7.0.0`
- **Isolated Database:** `mongodb-memory-server` `^10.1.4` (MongoDB 7.0.24 running locally in-memory for tests)
- **Frontend Build Tool:** Vite `6.4.6`

---

## 2. Backend Automated API Test Cases (`backend/tests/feedback.test.js`)

Command executed:
```powershell
cd backend
npm test
```

Latest Execution Summary:
- **Test Suites:** 1 passed, 1 total
- **Tests:** 14 passed, 14 total
- **Duration:** 4.222 s

| # | Test Case | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Backend health check (`GET /api/health`) | Returns `200`, `success: true`, `status: "ok"`, `database: "connected"` | Returned `200` with expected JSON fields (60 ms) | **PASS** |
| 2 | Create feedback successfully (`POST /api/feedback`) | Returns `201`, creates record in MongoDB with `_id` | Returned `201` with saved document fields (50 ms) | **PASS** |
| 3 | Reject invalid email (`POST /api/feedback`) | Returns `400`, `success: false`, email validation error | Returned `400` with validation message (10 ms) | **PASS** |
| 4 | Reject missing fields (`POST /api/feedback`) | Returns `400`, `success: false`, required fields message | Returned `400` with required-fields error (6 ms) | **PASS** |
| 5 | Reject invalid rating (`POST /api/feedback` with `6`, `0`, `3.5`) | Returns `400` for out-of-range or decimal ratings | All 3 invalid rating requests returned `400` (20 ms) | **PASS** |
| 6 | Retrieve all feedback (`GET /api/feedback`) | Returns `200`, `count: 2`, and 2 feedback records | Returned `200` with `count: 2` and array of 2 items (21 ms) | **PASS** |
| 7 | Search feedback (`GET /api/feedback?search=...`) | Filters records by customer `name` or `email` (case-insensitive) | Returned matching record for both name and email queries (26 ms) | **PASS** |
| 8 | Filter feedback by rating (`GET /api/feedback?rating=5`) | Returns only feedback with `rating === 5` | Returned `200` with 1 matching 5-star record (12 ms) | **PASS** |
| 9 | Retrieve feedback by ID (`GET /api/feedback/:id`) | Returns `200` with matching feedback document | Returned `200` with exact matching ID and name (14 ms) | **PASS** |
| 10 | Update feedback (`PUT /api/feedback/:id`) | Returns `200` and saves updated fields in MongoDB | Returned `200` with updated email and rating (23 ms) | **PASS** |
| 11 | Delete feedback (`DELETE /api/feedback/:id`) | Returns `200` and removes document from MongoDB | Returned `200`; `Feedback.findById` returned `null` (14 ms) | **PASS** |
| 12 | Handle invalid feedback ID (`GET`, `PUT`, `DELETE`) | Returns `400` with invalid ID message | All 3 requests returned `400` (14 ms) | **PASS** |
| 13 | Handle non-existing feedback ID (`GET`, `PUT`, `DELETE`) | Returns `404` with not-found message | All 3 requests returned `404` (19 ms) | **PASS** |
| 14 | Dashboard statistics (`GET /api/feedback/stats`) | Computes `totalFeedback`, `averageRating`, `fiveStarCount`, `lowRatingCount`, and `recentFeedback` from MongoDB | Returned `200` with `totalFeedback: 4`, `averageRating: 3.3`, `fiveStarCount: 2`, `lowRatingCount: 2`, and 4 recent items (19 ms) | **PASS** |

---

## 3. Frontend Production Build Verification

Command executed:
```powershell
cd frontend
npm run build
```

Actual Result:
- **Status:** **PASS**
- Vite transformed 1,672 modules and built `frontend/dist/` in `5.75s` with 0 errors (`dist/index.html`, `dist/assets/index-DHpdxo3B.css`, `dist/assets/index-C1nYyKr-.js`).

---

## 4. End-to-End Live MongoDB Atlas & Browser Verification

- **Status:** **Pending MongoDB Atlas `MONGODB_URI` configuration**
- Once `backend/.env` is configured with your MongoDB Atlas `MONGODB_URI`:
  1. Start the backend (`npm run dev` in `backend/`) and confirm `MongoDB Connected` appears without errors.
  2. Start the frontend (`npm run dev` in `frontend/`) and open `http://localhost:5173`.
  3. Verify `API Connected` in the top header, submit feedback, test search/rating filters, edit a record, delete a record, verify Dashboard stats update, and check browser DevTools console for zero errors.

---

## 5. Known Limitations & Test Notes

- Automated backend tests run against an isolated in-memory MongoDB (`mongodb-memory-server`) instead of the production MongoDB Atlas cluster to keep tests fast, repeatable, and safe.
- End-to-end UI workflows in a live browser against MongoDB Atlas require the user's `MONGODB_URI` in `backend/.env`.
