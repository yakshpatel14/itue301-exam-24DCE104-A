# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301: Advanced Web Development Frameworks (Set A)  
**Repository:** `itue301-exam-24DCE104-A`

---

## Project Structure

- `/frontend` — React (Vite) SPA with client-side routing, AuthContext, protected routes, and lazy-loaded Agent Panel
- `/backend` — Express.js REST API, Mongoose models, JWT + bcrypt authentication, custom middleware pipeline, `node-cache`, and `EventEmitter` background notifications

---

## MongoDB Setup

1. Ensure MongoDB Community Server is running locally on `mongodb://127.0.0.1:27017` or create a MongoDB Atlas cluster.
2. Set `MONGO_URI` in `/backend/.env` (see `.env.example` / `/backend/.env.example`).

---

## Backend Setup & Run Instructions

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm start
```

You can also start the backend directly with:

```bash
cd backend
node server.js
```

(`npm run seed` seeds 4 hubs — including 1 non-operational hub — and a sample delivery agent account: `agent@swiftparcel.in` / `Agent@123`.)

Required environment variables (`/backend/.env`):
- `PORT=5000`
- `MONGO_URI=<your-mongodb-connection-string>`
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

> Extracting `AgentPanel` with `React.lazy` + `Suspense` moves it into a separate `AgentPanel-B3nlqgNH.js` (`0.90 kB`) chunk that is downloaded only when an authenticated `agent` visits `/agent`. The main bundle difference between Task 1 and Task 2 also reflects the added `fetch` API integration in `LoginPage`, `BookParcelPage`, and `MyParcelsPage` plus Vite's dynamic module preload helper.

---

## Task 3: Richardson Maturity Model Assessment

The SwiftParcel API reaches **Level 2** of the Richardson Maturity Model because it organizes functionality around distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and applies proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed hypermedia control links (HATEOAS) to advertise next state transitions.

---

## Task 5(b): `GET /api/v1/hubs` Cache Response-Time Evidence

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `67.33` | `17.70` |
| 2 | `54.37` | `2.05` |
| 3 | `58.83` | `5.11` |
| **Average** | **`60.18 ms`** | **`8.29 ms`** |

*(Measured end-to-end against MongoDB Atlas; corresponding server-side `requestLogger` processing times averaged `54.33 ms` on MISS vs `0.67 ms` on HIT.)*

**Interpretation:** Cache `HIT` responses are roughly **7× faster** end-to-end (`8.29 ms` vs `60.18 ms`) because serving the hub list from `node-cache` in process memory eliminates the MongoDB network round-trip and query deserialization overhead.

---

## Task 5(d): Scaling Analysis (3 Load-Balanced Instances)

Running 3 SwiftParcel backend instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because both store state in a single Node process's local memory. With `node-cache`, a `PATCH /api/v1/hubs/:id` call hits only one instance and invalidates only its local cache, leaving the other two instances serving stale hub data; with an in-process `EventEmitter`, emitted `parcel-booked` events exist only inside the originating instance's memory, so notifications are silently lost if that instance crashes or restarts and cannot be load-shared across workers. To satisfy **stateless service design**—where no request-critical or shared state lives in local process memory and any instance can serve any request identically—replace `node-cache` with a centralized distributed cache such as **Redis**, and replace the in-process `EventEmitter` with a durable message broker or job queue such as **RabbitMQ** or **BullMQ (Redis-backed)** processed by independent background workers.
