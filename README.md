# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301: Advanced Web Development Frameworks (Set A)  
**Repository:** `itue301-exam-24DCE104-A`

---

## Project Structure

- `/frontend` — React (Vite) SPA with client-side routing, AuthContext, protected routes, and lazy-loaded Agent Panel
- `/backend` — Express.js REST API, Mongoose models, JWT + bcrypt authentication, custom middleware pipeline

---

## MongoDB Setup

1. Ensure MongoDB Community Server is running locally on `mongodb://127.0.0.1:27017` (or use a MongoDB Atlas connection string).
2. Set `MONGO_URI` in `/backend/.env` (for example: `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel`).

---

## Backend Setup & Run Instructions

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm start
```

(`npm run seed` seeds 4 hubs — including 1 non-operational hub — and a sample delivery agent account.)

You can also start the backend directly with:

```bash
cd backend
node server.js
```

Required environment variables (`/backend/.env`):
- `PORT=5000`
- `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel`
- `JWT_SECRET=<your-jwt-secret>`

---

## Frontend Setup & Run Instructions

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

To create a production build:

```bash
cd frontend
npm run build
```

---

## Task 2: Lazy Loading Bundle Size Comparison

| Build Stage | Main JS Bundle (`index-*.js`) | Gzip Size | Lazy Chunk (`AgentPanel-*.js`) |
| --- | --- | --- | --- |
| Before `React.lazy` (Task 1 static import) | `268.82 kB` (`index-DpAjJm0i.js`) | `85.01 kB` | None (bundled in main chunk) |
| After `React.lazy` + API Integration (Task 2) | `273.66 kB` (`index-DDrXjUzT.js`) | `86.50 kB` | `0.90 kB` (`AgentPanel-B3nlqgNH.js`, gzip `0.42 kB`) |

> Note: Extracting `AgentPanel` with `React.lazy` + `Suspense` moves it into a separate `AgentPanel-B3nlqgNH.js` (`0.90 kB`) chunk that is downloaded only when an authenticated `agent` visits `/agent`. The main bundle difference between Task 1 and Task 2 also reflects the added `fetch` API integration in `LoginPage`, `BookParcelPage`, and `MyParcelsPage` plus Vite's dynamic module preload helper.

---

## Task 3: Richardson Maturity Model Assessment

The SwiftParcel API reaches **Level 2** of the Richardson Maturity Model because it organizes functionality around distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and applies proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed hypermedia control links (HATEOAS) to advertise next state transitions.
