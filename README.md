# LakeSide Hotel

A full-stack hotel reservation platform built with **Java 17**, **Spring Boot 3.2.5**, **Spring Security 6 (JWT)**, **PostgreSQL 16**, and **React 18**.

[![CI](https://github.com/siddhikhalate/Hotel-management/actions/workflows/ci.yml/badge.svg)](https://github.com/siddhikhalate/Hotel-management/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-0F1E2E?logo=vercel)](https://hotel-management-f7qn.vercel.app)
[![Swagger UI](https://img.shields.io/badge/Swagger%20UI-OpenAPI%203-C69C4D?logo=swagger&logoColor=white)](https://hotel-management-mzow.onrender.com/swagger-ui.html)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)](https://adoptium.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)

- **Live App:** https://hotel-management-f7qn.vercel.app
- **Swagger UI:** https://hotel-management-mzow.onrender.com/swagger-ui.html
- **Health Check:** https://hotel-management-mzow.onrender.com/actuator/health
- **Guest Access:** Register a guest account at [`/register`](https://hotel-management-f7qn.vercel.app/register) *(or configure `DEMO_GUEST_EMAIL` / `DEMO_GUEST_PASSWORD` in `.env` to seed a one-click demo user)*.

> **Note:** Backend is on a free tier and may take 30–60 s to wake up on first visit. The frontend shows a cold-start banner until the server responds.

---

## Preview

| Resort Exterior | Emerald Lake Deluxe | Royal Panoramic Suite |
| :---: | :---: | :---: |
| ![LakeSide Hotel Exterior](Frontend/lakeSide-hotel/public/images/hotel/hero.jpg) | ![Emerald Lake Deluxe](Frontend/lakeSide-hotel/public/images/rooms/deluxe/emerald-1.jpg) | ![Royal Panoramic Suite](Frontend/lakeSide-hotel/public/images/rooms/suite/royal-1.jpg) |

*(Additional full-page UI captures can be added to [`docs/screenshots/`](docs/screenshots/).)*

---

## Key Features

- **Double-Booking Prevention:** Serializes concurrent reservations using JPA `@Lock(LockModeType.PESSIMISTIC_WRITE)` plus overlap detection (`checkIn < existingCheckOut && checkOut > existingCheckIn`).
- **JWT Auth & RBAC:** Stateless `HS256` JWT authentication, admin-only endpoints (`/api/roles/**`, `/bookings/admin/stats`, room CRUD), and owner checks on bookings and profiles.
- **Database Migrations:** Versioned PostgreSQL schema (`V1`, `V2`) managed by Flyway with `hibernate.ddl-auto: validate`.
- **Cloud Room Media:** Cloudinary multipart upload (`CloudinaryImageStorageService`) storing only image URLs, plus 3-photo room galleries with local fallback.
- **Multi-Criteria Filtering:** Server-side paginated room search (`GET /rooms/paged`) by check-in/out dates, room type, price range (`₹`), guest count, and sorting.
- **Room Details & Price Calculator:** 3-photo gallery, INR (`₹`) formatting, and live `GST (estimate)` calculation (`5%` up to ₹7,500/night, `18%` above).
- **Guest & Admin Portals:** Protected `/my-bookings` and `/profile` with inline cancellation, and an `/admin` dashboard with total revenue, daily occupancy `%`, and category metrics.
- **Automated Tests & CI:** `21` backend tests (JUnit 5, Mockito, MockMvc, H2) and `12` frontend tests (Vitest, RTL) run in GitHub Actions.

---

## Engineering Highlights

- **Pessimistic Row Locking over Optimistic Retries:** `BookingService.saveBooking` locks the target `Room` row (`SELECT ... FOR UPDATE`) inside `@Transactional` before running `existsOverlappingBooking`, preventing two concurrent requests from booking overlapping dates while allowing same-day turnover (`existingCheckOut == newCheckIn`).
- **DTO Isolation & Sanitized Responses:** Registration binds exclusively to `RegisterRequest` (ignoring `id` and `roles`), `UserResponse` omits password hashes, and `GlobalExceptionHandler` returns consistent JSON (`ApiErrorResponse`) without stack traces.
- **Flyway + `ddl-auto: validate`:** Replaced Hibernate auto-DDL and PostgreSQL `OID` blobs (`V2__room_image_urls_and_metadata.sql`) with URL-based `photo_url` and `room_images` tables plus booking/email/code indexes.
- **Resilient Media & Cold-Start UX:** `RoomImage` falls back across `onlineUrl -> localPath -> room-placeholder.jpg`, while Axios interceptors drive `ServerWakeupBanner` whenever Render takes longer than `2.5s` to wake up.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 17, Spring Boot 3.2.5, Spring Security 6, JJWT 0.11.5, Spring Data JPA, Flyway, Springdoc OpenAPI, Actuator |
| **Database** | PostgreSQL 16 (Local / Neon), H2 (in-memory PostgreSQL mode for tests) |
| **Frontend** | React 18, Vite 4.4.5, React Router 6, Bootstrap 5.3, Axios, Day.js |
| **Media & Infra** | Cloudinary, Unsplash assets, Docker, Render, Vercel, GitHub Actions |
| **Testing** | JUnit 5, Mockito, MockMvc, Spring Security Test, Vitest 1.6, React Testing Library |

---

## Architecture

Full Mermaid diagrams (System Architecture, Entity-Relationship Diagram from JPA entities, and Booking Concurrency Sequence) are in [`docs/architecture.md`](docs/architecture.md).

```mermaid
flowchart LR
    User["Browser"] -->|"HTTPS SPA"| Vercel["Vercel (React 18 + Vite)"]
    Vercel -->|"REST + Bearer JWT"| Render["Render Docker (Spring Boot :9192)"]
    Render -->|"SSL + Flyway"| Neon["Neon PostgreSQL 16"]
    Render -->|"Room Upload"| Cloudinary["Cloudinary API"]
```

---

## Quick Start

### 1. One Command with Docker Compose
```powershell
Copy-Item .env.example .env   # macOS/Linux: cp .env.example .env
docker compose up --build
```
Verify: `http://localhost:9192/actuator/health` (`{"status":"UP"}`), `http://localhost:9192/swagger-ui.html`, and `http://localhost:5173`.

### 2. Manual Local Setup (Windows PowerShell)
Create PostgreSQL 16 database `lakeside_hotel`, then run backend and frontend in two terminals:

```powershell
# Terminal 1 — Backend
cd Backend\lakeSide-hotel
Copy-Item .env.example .env   # set SPRING_DATASOURCE_PASSWORD and JWT_SECRET
.\mvnw.cmd spring-boot:run

# Terminal 2 — Frontend
cd Frontend\lakeSide-hotel
Copy-Item .env.example .env
npm install
npm run dev
```
*(On macOS/Linux replace `Copy-Item` with `cp` and `.\mvnw.cmd` with `./mvnw`.)*

---

## Documentation

- **API Reference:** [`docs/API.md`](docs/API.md)
- **Architecture & Diagrams:** [`docs/architecture.md`](docs/architecture.md)
- **Environment, Structure & Free-Tier Deployment:** [`docs/CONFIGURATION.md`](docs/CONFIGURATION.md)
- **Unsplash Photo Credits:** [`docs/CREDITS.md`](docs/CREDITS.md)

---

## Tests & CI

```powershell
# Backend (21 tests: JUnit 5, Mockito, MockMvc, H2)
cd Backend\lakeSide-hotel; .\mvnw.cmd test

# Frontend (12 tests: Vitest, React Testing Library + production build)
cd Frontend\lakeSide-hotel; npm test; npm run build
```

GitHub Actions (`.github/workflows/ci.yml`) runs both suites on pushes and pull requests to `main` and `upgrade`.

---

## Known Limitations

- Free-tier Render containers sleep after 15 minutes of inactivity (`30–60s` cold start).
- Reservations confirm without a live payment gateway; GST (`5%` / `18%` slabs) is an estimate (`GST (estimate)`).
- Home page guest reviews are marked as demo content.

## Future Improvements

- Payment gateway integration (Razorpay / Stripe) with idempotency keys
- Email booking & cancellation confirmations
- Refresh token rotation alongside short-lived access JWTs

## Author

**Siddhi Khalate** — GitHub: [@siddhikhalate](https://github.com/siddhikhalate)
