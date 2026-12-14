# LakeSide Hotel — Luxury Waterfront Sanctuary & Booking Platform

[![CI](https://github.com/siddhikhalate/Hotel-management/actions/workflows/ci.yml/badge.svg)](https://github.com/siddhikhalate/Hotel-management/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-0F1E2E?logo=vercel)](https://hotel-management-f7qn.vercel.app)
[![Swagger UI](https://img.shields.io/badge/API%20Docs-Swagger%20UI-C69C4D?logo=swagger&logoColor=white)](https://hotel-management-mzow.onrender.com/swagger-ui.html)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)](https://adoptium.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

A production-grade full-stack Hotel Room Reservation & Management platform built with **Java 17**, **Spring Boot 3.2.5**, **Spring Security 6 (JWT)**, **PostgreSQL 16 + Flyway**, and **React 18 + Vite**, featuring pessimistic row-level double-booking protection, multi-criteria room filtering, Cloudinary media storage, INR (`₹`) GST estimation, role-based Admin analytics, automated testing, and GitHub Actions CI.

---

## Live Links & Demo Credentials

- **Live Frontend (Vercel):** https://hotel-management-f7qn.vercel.app
- **Live Backend Health Check (Render):** https://hotel-management-mzow.onrender.com/actuator/health
- **Live Swagger / OpenAPI Docs:** https://hotel-management-mzow.onrender.com/swagger-ui.html

> **Cold-Start Note:** The backend runs on Render's free tier and sleeps after 15 minutes of inactivity. The frontend automatically displays a `"Waking up the free-tier backend server..."` banner during the initial 30–60 second spin-up.

### Demo Guest Account
- **Email:** `guest@lakesidehotel.com`
- **Password:** `GuestDemoPass123!`
- *(You can also register a brand-new guest account at `/register`, or seed an Admin account locally/in cloud via `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables.)*

---

## Visual Preview

| Waterfront Hero Banner | Emerald Lake Deluxe | Royal Panoramic Suite |
| :---: | :---: | :---: |
| ![LakeSide Hotel Waterfront Hero](Frontend/lakeSide-hotel/public/images/hotel/hero.jpg) | ![Emerald Lake Deluxe](Frontend/lakeSide-hotel/public/images/rooms/deluxe/emerald-1.jpg) | ![Royal Panoramic Suite](Frontend/lakeSide-hotel/public/images/rooms/suite/royal-1.jpg) |

*(Add full-page browser captures to `docs/screenshots/` anytime to showcase the filter grid, 3-photo Room Details calculator, and Admin Dashboard.)*

---

## Features (Implemented)

### Security & Access Control
- Stateless **JWT (`HS256`) authentication** with token expiration verification on frontend startup (persists login cleanly across browser refreshes).
- **Role-Based Access Control (RBAC):** Admin-only room CRUD, `/api/roles/**`, and `/bookings/admin/stats`; strict **ownership verification** on user profiles, booking lookups by confirmation code, and booking cancellations.
- **DTO isolation:** Registration uses `RegisterRequest` (ignores `id`/`roles`, returns `UserResponse` with no password hashes).
- Unified Spring Security CORS (`CorsConfigurationSource`) and structured JSON `401` / `403` / `400` / `404` / `409` responses via `GlobalExceptionHandler`.

### Booking Engine & Concurrency Safety
- Correct date-overlap detection (`newCheckIn < existingCheckOut && newCheckOut > existingCheckIn`), allowing same-day turnover when one guest checks out and another checks in.
- **Double-booking prevention:** Acquires a JPA `@Lock(LockModeType.PESSIMISTIC_WRITE)` lock on the `Room` row (`findByIdWithLock`) combined with an overlap query inside a `@Transactional` boundary.
- Bean Validation (`@Valid`) and domain checks for past dates, check-out after check-in, and adult/child guest counts (`1–12` guests).

### Backend Architecture & Quality
- **Flyway migrations** (`V1__init_schema.sql`, `V2__room_image_urls_and_metadata.sql`) with `hibernate.ddl-auto: validate` and PostgreSQL indexes.
- **Cloudinary integration** (`CloudinaryImageStorageService`) storing only public image URLs (`photo_url`, `room_images`) instead of database LOB/OID blobs.
- Server-side **pagination & multi-criteria filtering** (`GET /rooms/paged`, `GET /bookings/paged`), **Springdoc OpenAPI / Swagger UI**, and **Spring Boot Actuator** health endpoint.
- Idempotent `DataInitializer` seeding `ROLE_USER`, `ROLE_ADMIN`, 8 themed rooms, and optional env-configured Admin and Demo Guest accounts.

### Luxury Frontend & User Experience
- **Design system:** Deep navy (`#0F1E2E`), champagne gold (`#C69C4D`), warm ivory (`#FAF8F5`), `Playfair Display` headings, and `Plus Jakarta Sans` UI/tabular-numeric pricing in Indian Rupees (`₹` via `Intl.NumberFormat("en-IN")`).
- **Home & Discovery:** Full-width hero with inline availability search, featured rooms, resort amenities, 8-photo gallery, demo guest reviews, footer with photographer credits, and `RoomCardSkeleton` / `RoomDetailsSkeleton` loading states.
- **Room Details & Price Calculator:** 3-photo room gallery (bedroom, seating/view, bath) with keyboard/button switching, 3-tier `RoomImage` fallback (`onlineUrl -> localPath -> /images/fallback/room-placeholder.jpg`), and live slabbed `GST (estimate)` calculation (`5%` up to ₹7,500/night, `18%` above).
- **Multi-Criteria Room Filter Grid:** Filter by check-in/check-out dates, room type, min/max price (`₹`), minimum guests, and sorting with server-side pagination.
- **Guest & Admin Dashboards:** Protected `/my-bookings` and `/profile` with inline booking cancellation; protected `/admin` dashboard displaying Total Revenue (`₹`), Today's Occupancy (`%`), Active & Upcoming bookings, revenue breakdown by category, and room/booking management.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 17, Spring Boot 3.2.5, Spring Security 6, JJWT 0.11.5, Spring Data JPA, Hibernate 6, Flyway 9.22.3, Bean Validation, Springdoc OpenAPI 2.5.0, Actuator |
| **Database** | PostgreSQL 16 (Local / Neon Cloud), H2 (in-memory PostgreSQL mode for automated tests) |
| **Media Storage** | Cloudinary (URL-based room uploads) + Unsplash curated local/CDN assets (`<= 300 KB`) |
| **Frontend** | React 18, Vite 4.4.5, React Router 6, Bootstrap 5.3, React-Bootstrap, Axios, Day.js, React Icons |
| **Testing & CI** | JUnit 5, Mockito, MockMvc, Spring Security Test, Vitest 1.6, React Testing Library, GitHub Actions |
| **Deployment** | Docker (multi-stage build), Render (Backend), Neon (PostgreSQL 16), Vercel (Frontend SPA) |

---

## Architecture & Database Diagrams

### System Architecture

```mermaid
flowchart LR
    User["Guest / Admin Browser"] -->|"HTTPS (React SPA)"| Vercel["Vercel CDN\n(hotel-management-f7qn.vercel.app)"]
    Vercel -->|"REST API + JWT Bearer"| Render["Render Docker Service\nSpring Boot 3.2.5 (:9192)"]
    Render -->|"JPA + HikariCP (SSL)"| Neon["Neon PostgreSQL 16\n(Flyway Managed)"]
    Render -->|"Admin Image Upload"| Cloudinary["Cloudinary Media API"]
    User -->|"Curated Room & Resort Photos"| CDN["Unsplash CDN / Local /images"]
```

### Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned_to
    ROOM ||--o{ ROOM_IMAGES : displays
    ROOM ||--o{ BOOKED_ROOM : reserved_by

    USERS {
        bigint id PK
        varchar email
        varchar first_name
        varchar last_name
        varchar password
    }
    ROLES {
        bigint id PK
        varchar name
    }
    USER_ROLES {
        bigint user_id FK
        bigint role_id FK
    }
    ROOM {
        bigint id PK
        varchar title
        varchar room_type
        numeric room_price
        varchar description
        integer max_guests
        varchar amenities
        boolean is_booked
        varchar photo_url
    }
    ROOM_IMAGES {
        bigint room_id FK
        varchar image_url
        integer display_order
    }
    BOOKED_ROOM {
        bigint booking_id PK
        bigint room_id FK
        date check_in
        date check_out
        varchar guest_full_name
        varchar guest_email
        integer adults
        integer children
        integer total_guest
        varchar confirmation_code
    }
```

---

## API Reference

| Group | Method | Endpoint | Access | Description |
|---|---|---|---|---|
| **Auth** | `POST` | `/auth/register-user` | Public | Register new user via `RegisterRequest` DTO (`ROLE_USER`) |
| **Auth** | `POST` | `/auth/login` | Public | Authenticate & return `JwtResponse` (`id`, `email`, `token`, `roles`) |
| **Rooms** | `GET` | `/rooms/all-rooms` | Public | List all rooms |
| **Rooms** | `GET` | `/rooms/paged` | Public | Paginated & filtered rooms (`page`, `size`, `sortBy`, `sortDir`, `roomType`, `minPrice`, `maxPrice`, `guests`, `checkInDate`, `checkOutDate`) |
| **Rooms** | `GET` | `/rooms/room/types` | Public | Distinct room types |
| **Rooms** | `GET` | `/rooms/room/{roomId}` | Public | Room details & 3-photo gallery |
| **Rooms** | `GET` | `/rooms/available-rooms` | Public | Available rooms by `checkInDate`, `checkOutDate`, optional `roomType` |
| **Rooms** | `POST` | `/rooms/add/new-room` | `ROLE_ADMIN` | Create room (`MultipartFile` -> Cloudinary or `photoUrl` / `photoUrls`) |
| **Rooms** | `PUT` | `/rooms/update/{roomId}` | `ROLE_ADMIN` | Update room metadata & images |
| **Rooms** | `DELETE` | `/rooms/delete/room/{roomId}` | `ROLE_ADMIN` | Delete room |
| **Bookings** | `POST` | `/bookings/room/{roomId}/booking` | Authenticated | Create booking with pessimistic lock & overlap check |
| **Bookings** | `GET` | `/bookings/confirmation/{code}` | Owner / Admin | Look up reservation by confirmation code |
| **Bookings** | `GET` | `/bookings/user/{email}/bookings` | Owner / Admin | List bookings for authenticated user email |
| **Bookings** | `DELETE` | `/bookings/booking/{bookingId}/delete` | Owner / Admin | Cancel booking |
| **Bookings** | `GET` | `/bookings/all-bookings` | `ROLE_ADMIN` | List all reservations |
| **Bookings** | `GET` | `/bookings/paged` | `ROLE_ADMIN` | Paginated reservations |
| **Bookings** | `GET` | `/bookings/admin/stats` | `ROLE_ADMIN` | Total revenue, occupancy `%` today, active/upcoming count, category breakdown |
| **Users** | `GET` | `/users/{email}` | Owner / Admin | Fetch sanitized `UserResponse` |
| **Users** | `GET` | `/users/all` | `ROLE_ADMIN` | List all users (`UserResponse`) |
| **Users** | `DELETE` | `/users/delete/{email}` | Owner / Admin | Delete user by email |
| **Roles** | `GET/POST/DELETE` | `/api/roles/**` | `ROLE_ADMIN` | List, create, delete, assign, or remove user roles |
| **Ops** | `GET` | `/actuator/health` | Public | Liveness & readiness health probe |
| **Docs** | `GET` | `/swagger-ui.html` | Public | Interactive OpenAPI 3 documentation |

---

## Folder Structure

```text
Hotel-app/
├── .github/workflows/ci.yml                 # GitHub Actions CI (Maven test + Vitest + Vite build)
├── Backend/lakeSide-hotel/
│   ├── Dockerfile                           # Multi-stage Java 17 image tuned for 512 MB RAM
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/lakeSideHotel/
│       │   ├── config/                      # DataInitializer (roles, demo rooms, optional admin/guest), OpenApiConfig
│       │   ├── controller/                  # Auth, Booking, Room, User, Role REST controllers
│       │   ├── exception/                   # GlobalExceptionHandler & domain exceptions
│       │   ├── model/                       # User, Role, Room, BookedRoom entities
│       │   ├── repository/                  # JPA repositories + pessimistic lock & overlap queries
│       │   ├── request/ & response/         # Validated DTOs, ApiErrorResponse, PageResponse, AdminStatsResponse
│       │   ├── security/                    # WebSecurityConfig, JWT filter/utils, entry point & denied handler
│       │   └── service/                     # BookingService, RoomService, CloudinaryImageStorageService, UserService
│       ├── main/resources/
│       │   ├── application.yml
│       │   └── db/migration/                # V1__init_schema.sql, V2__room_image_urls_and_metadata.sql
│       └── test/                            # JUnit 5, Mockito, MockMvc tests + H2 test config
└── Frontend/lakeSide-hotel/
    ├── vercel.json                          # SPA rewrite rule for client-side routes
    ├── vite.config.js                       # Vite + Vitest jsdom test config
    ├── public/images/
    │   ├── fallback/room-placeholder.jpg
    │   ├── hotel/                           # hero.jpg + gallery-1..8.jpg
    │   └── rooms/{single,double,deluxe,suite,family}/
    ├── scripts/                             # unsplash-images.mjs & unsplash-manifest.json
    └── src/
        ├── data/roomImages.js               # roomImagesByName, roomImagesByType, getRoomImages, INR/GST helpers
        ├── components/
        │   ├── admin/                       # Admin analytics dashboard
        │   ├── auth/                        # AuthProvider, RequireAuth, RequireAdmin, Login, Register, Profile
        │   ├── bookings/                    # Checkout, BookingForm, BookingSummary, Bookings, MyBookings, FindBooking
        │   ├── common/                      # RoomImage, ServerWakeupBanner, RoomSearch, Skeletons, HotelService
        │   ├── layout/                      # NavBar, HeaderMain, Footer
        │   ├── room/                        # Room, RoomCard, RoomDetails, RoomListing, AddRoom, EditRoom
        │   └── utils/ApiFuntions.js         # Axios client, error extractor, cold-start status tracker
        └── test/                            # Vitest + React Testing Library specs
```

---

## Local Setup (Windows / macOS / Linux)

### Option A: One-Command Setup with Docker Compose
```powershell
Copy-Item .env.example .env   # macOS/Linux: cp .env.example .env
docker compose up --build
```
- Check backend health: `GET http://localhost:9192/actuator/health` -> `{"status":"UP"}`
- Swagger UI: `http://localhost:9192/swagger-ui.html`
- Frontend: `http://localhost:5173`
*(To run only Postgres + Backend without the frontend container: `docker compose up --build postgres backend`.)*

### Option B: Manual Local Setup (Without Docker)
#### Prerequisites
- **Java 17** (`java -version`)
- **PostgreSQL 16** running locally on port `5432`
- **Node.js 18+** (`node -v`)

### 1. Create Database
```sql
CREATE DATABASE lakeside_hotel;
```

### 2. Configure & Run Backend
```powershell
cd Backend\lakeSide-hotel
Copy-Item .env.example .env
# Edit .env with your PostgreSQL password and a 64-byte Base64 JWT_SECRET
.\mvnw.cmd spring-boot:run
```
- Backend starts at `http://localhost:9192`
- Swagger UI: `http://localhost:9192/swagger-ui.html`
- Actuator Health: `http://localhost:9192/actuator/health`

### 3. Configure & Run Frontend
```powershell
cd Frontend\lakeSide-hotel
Copy-Item .env.example .env
npm install
npm run dev
```
- Frontend opens at `http://localhost:5173`

---

## Environment Variables

### Backend (`Backend/lakeSide-hotel/.env`)

| Variable | Required | Description / Example |
|---|---|---|
| `SPRING_DATASOURCE_URL` | Yes | `jdbc:postgresql://localhost:5432/lakeside_hotel` |
| `SPRING_DATASOURCE_USERNAME` | Yes | `postgres` |
| `SPRING_DATASOURCE_PASSWORD` | Yes | Local or cloud PostgreSQL password |
| `PORT` | No | Server port (default `9192`; Render sets dynamically) |
| `JWT_SECRET` | Yes | Base64-encoded 32+ byte (`256+ bit`) signing key |
| `JWT_EXPIRATION` | No | Token lifetime in ms (default `86400000` / 24h) |
| `CORS_ALLOWED_ORIGINS` | No | Comma-separated allowed frontend origins (no trailing `/`) |
| `SEED_DEMO_ROOMS` | No | `true` to seed 8 demo rooms on empty database |
| `DB_POOL_MAX_SIZE` | No | HikariCP max pool size (default `5`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | No | Optional initial `ROLE_ADMIN` account seeded on startup |
| `DEMO_GUEST_EMAIL` / `DEMO_GUEST_PASSWORD` | No | Optional `ROLE_USER` demo account seeded on startup |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name for room photo uploads |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret |
| `CLOUDINARY_FOLDER` | No | Upload folder (default `lakeside-hotel/rooms`) |

### Frontend (`Frontend/lakeSide-hotel/.env`)

| Variable | Required | Description / Example |
|---|---|---|
| `VITE_API_URL` | Yes | Backend base URL (`http://localhost:9192` or `https://hotel-management-mzow.onrender.com`) |

---

## Automated Tests & CI

Run backend tests (`19` tests using JUnit 5, Mockito, MockMvc, and H2 PostgreSQL mode):
```powershell
cd Backend\lakeSide-hotel
.\mvnw.cmd test
```

Run frontend unit & component tests (`12` tests using Vitest and React Testing Library) + production build:
```powershell
cd Frontend\lakeSide-hotel
npm test
npm run build
```

GitHub Actions (`.github/workflows/ci.yml`) runs both suites automatically on every push and pull request targeting `main` or `upgrade`.

---

## Deployment Summary (Free Tier)

| Component | Platform | Free-Tier Limits |
|---|---|---|
| **Database** | Neon PostgreSQL 16 | `0.5 GB` storage, `100` CU-hrs/month, auto-suspends after 5 min idle |
| **Backend** | Render Docker Web Service | `512 MB` RAM, `0.1` CPU, `750` hrs/month, sleeps after 15 min idle |
| **Frontend** | Vercel Hobby | `100 GB` bandwidth/month, SPA rewrites via `vercel.json` |
| **Images** | Cloudinary Free | `25` credits/month, `10 MB` max upload |

---

## Photo Credits (Unsplash)

All room, hero, and resort gallery photography is sourced under the [Unsplash License](https://unsplash.com/license):

Photo by [Irena Oze](https://unsplash.com/@iistyle?utm_source=lakeside_hotel&utm_medium=referral), [N1CE](https://unsplash.com/@n1ce?utm_source=lakeside_hotel&utm_medium=referral), [Suzanne Rushton](https://unsplash.com/@suzanne_ella?utm_source=lakeside_hotel&utm_medium=referral), [Wemel Wood](https://unsplash.com/@wemelwood?utm_source=lakeside_hotel&utm_medium=referral), [reisetopia](https://unsplash.com/@reisetopia?utm_source=lakeside_hotel&utm_medium=referral), [Benjamin R.](https://unsplash.com/@dapperprofessional?utm_source=lakeside_hotel&utm_medium=referral), [Frugal Flyer](https://unsplash.com/@frugalflyer?utm_source=lakeside_hotel&utm_medium=referral), [Antonio Araujo](https://unsplash.com/@antonioaaaraujo?utm_source=lakeside_hotel&utm_medium=referral), [Hari's Court Hotel](https://unsplash.com/@hariscourtdelhi?utm_source=lakeside_hotel&utm_medium=referral), [Sang Ho](https://unsplash.com/@hovansang18?utm_source=lakeside_hotel&utm_medium=referral), [Paul Yong](https://unsplash.com/@paulysj?utm_source=lakeside_hotel&utm_medium=referral), [Aquilion Property](https://unsplash.com/@aquilionproperty?utm_source=lakeside_hotel&utm_medium=referral), [ajay Thakur](https://unsplash.com/@ajaytravel9?utm_source=lakeside_hotel&utm_medium=referral), [Shoham Avisrur](https://unsplash.com/@shoham_avisrur?utm_source=lakeside_hotel&utm_medium=referral), [Vije Vijendranath](https://unsplash.com/@vijev?utm_source=lakeside_hotel&utm_medium=referral), [Rod Long](https://unsplash.com/@rodlong?utm_source=lakeside_hotel&utm_medium=referral), [Flavio Anibal](https://unsplash.com/@flavioanibal1?utm_source=lakeside_hotel&utm_medium=referral), [mark champs](https://unsplash.com/@markchamps21?utm_source=lakeside_hotel&utm_medium=referral), [Rakib Khan](https://unsplash.com/@rakibkhulna?utm_source=lakeside_hotel&utm_medium=referral), [immo RENOVATION](https://unsplash.com/@immorenovation?utm_source=lakeside_hotel&utm_medium=referral), [Tran Vinh](https://unsplash.com/@vinhtran21?utm_source=lakeside_hotel&utm_medium=referral), [Masato Tsuchiya](https://unsplash.com/@masatogoodbye?utm_source=lakeside_hotel&utm_medium=referral), [Dynamic Hong Kong](https://unsplash.com/@dynamic_hk?utm_source=lakeside_hotel&utm_medium=referral), [Alex Muzenhardt](https://unsplash.com/@amuzenhardt?utm_source=lakeside_hotel&utm_medium=referral), [Point3D Commercial Imaging Ltd.](https://unsplash.com/@3dottawa?utm_source=lakeside_hotel&utm_medium=referral), [Dzordzoe Noamesi](https://unsplash.com/@dzn__?utm_source=lakeside_hotel&utm_medium=referral), [Alex Sanislav](https://unsplash.com/@alexsanislav?utm_source=lakeside_hotel&utm_medium=referral), [Yuliya Pankevich](https://unsplash.com/@i_story_pictures?utm_source=lakeside_hotel&utm_medium=referral), [Maverick Frame](https://unsplash.com/@maverickframe?utm_source=lakeside_hotel&utm_medium=referral), [Anastase Maragos](https://unsplash.com/@visualsbyroyalz?utm_source=lakeside_hotel&utm_medium=referral), [Dominik Neuner](https://unsplash.com/@moalach?utm_source=lakeside_hotel&utm_medium=referral), [Pascal Debrunner](https://unsplash.com/@debrupas?utm_source=lakeside_hotel&utm_medium=referral), [Aalo Lens](https://unsplash.com/@aalolens?utm_source=lakeside_hotel&utm_medium=referral), [Michael Navarro](https://unsplash.com/@mitchnavar?utm_source=lakeside_hotel&utm_medium=referral), and [Theo Lonic](https://unsplash.com/@thorai9akira?utm_source=lakeside_hotel&utm_medium=referral) on [Unsplash](https://unsplash.com/?utm_source=lakeside_hotel&utm_medium=referral).

---

## Known Limitations
- **Cold-start delay:** Render free-tier web services sleep after 15 minutes of inactivity; the first request takes ~30–60 seconds to boot Spring Boot (mitigated in the UI via `ServerWakeupBanner`).
- **Demo booking & pricing:** Reservations confirm immediately without a live payment gateway; GST rates (`5%` up to ₹7,500/night, `18%` above) are displayed as `GST (estimate)`.
- **Guest reviews:** Home page guest testimonials are marked as demo portfolio content.

---

## Author

**Siddhi Khalate** — GitHub: [@siddhikhalate](https://github.com/siddhikhalate)
