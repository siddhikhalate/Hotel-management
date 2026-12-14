# Configuration, Folder Structure & Deployment Guide

## Environment Variables

### Root `.env` (for `docker compose up`)
Copy [`.env.example`](../.env.example) to `.env` at the repository root. Never commit `.env` or `.env.local` files.

| Variable | Required | Default / Example | Description |
|---|---|---|---|
| `POSTGRES_DB` | Yes | `lakeside_hotel` | Database name for Postgres container |
| `POSTGRES_USER` | Yes | `postgres` | Postgres username |
| `POSTGRES_PASSWORD` | Yes | `change_me_postgres_password` | Postgres password |
| `PORT` | No | `9192` | Spring Boot HTTP port |
| `JWT_SECRET` | Yes | Base64 (`>= 256` bits) | HMAC-SHA256 signing key for JWTs |
| `JWT_EXPIRATION` | No | `86400000` | Token validity in milliseconds (`24h`) |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:5173,http://localhost:3000` | Comma-separated origins (no trailing `/`) |
| `SEED_DEMO_ROOMS` | No | `true` | Seeds 8 demo rooms on startup if missing |
| `DB_POOL_MAX_SIZE` | No | `5` | HikariCP max connection pool size |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | No | Empty (skipped) | Seeds an initial `ROLE_ADMIN` account when both are set |
| `DEMO_GUEST_EMAIL` / `DEMO_GUEST_PASSWORD` | No | Empty (skipped) | Seeds an optional `ROLE_USER` demo account when both are set |
| `CLOUDINARY_CLOUD_NAME` / `API_KEY` / `API_SECRET` | No | Empty | Enables multipart upload to Cloudinary instead of URL-only rooms |
| `CLOUDINARY_FOLDER` | No | `lakeside-hotel/rooms` | Target folder inside Cloudinary |
| `VITE_API_URL` | Yes | `http://localhost:9192` | Backend base URL baked into the Vite frontend bundle |

### Separate Manual Setup Files
- **Backend (`Backend/lakeSide-hotel/.env`):** Uses `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` alongside the backend variables above (see `Backend/lakeSide-hotel/.env.example`).
- **Frontend (`Frontend/lakeSide-hotel/.env`):** Sets `VITE_API_URL=http://localhost:9192` (see `Frontend/lakeSide-hotel/.env.example`).
- **Unsplash Script (`Frontend/lakeSide-hotel/.env.local`):** Optional `UNSPLASH_ACCESS_KEY` used only offline by `scripts/unsplash-images.mjs` (never bundled by Vite).

---

## Repository Structure

```text
Hotel-management/
├── .github/workflows/ci.yml                 # Maven test + Vitest + Vite build CI
├── docker-compose.yml                       # Postgres 16 + Backend + Frontend SPA
├── .env.example                             # Root environment template
├── docs/
│   ├── API.md                               # Full REST API table
│   ├── CONFIGURATION.md                     # Environment, folder layout & deploy limits
│   ├── CREDITS.md                           # Unsplash photo attributions
│   ├── architecture.md                      # Mermaid architecture, ERD, booking sequence
│   └── screenshots/                         # Captured UI screenshots
├── Backend/lakeSide-hotel/
│   ├── Dockerfile                           # Multi-stage Java 17 build (512 MB RAM tuned)
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/lakeSideHotel/
│       │   ├── config/                      # DataInitializer, OpenApiConfig
│       │   ├── controller/                  # Auth, Booking, Room, User, Role controllers
│       │   ├── exception/                   # GlobalExceptionHandler & custom exceptions
│       │   ├── model/                       # User, Role, Room, BookedRoom
│       │   ├── repository/                  # JPA queries + PESSIMISTIC_WRITE lock
│       │   ├── request/ & response/         # Validated DTOs & response wrappers
│       │   ├── security/                    # WebSecurityConfig, JWT filter/utils/handlers
│       │   └── service/                     # BookingService, RoomService, Cloudinary, User, Role
│       ├── main/resources/
│       │   ├── application.yml
│       │   └── db/migration/                # V1__init_schema.sql, V2__room_image_urls_and_metadata.sql
│       └── test/                            # JUnit 5, Mockito, MockMvc + H2 test config
└── Frontend/lakeSide-hotel/
    ├── Dockerfile & nginx.conf              # Nginx SPA build
    ├── vercel.json                          # Vercel SPA rewrite rules
    ├── vite.config.js                       # Vite + Vitest jsdom config
    ├── public/images/
    │   ├── fallback/room-placeholder.jpg
    │   ├── hotel/                           # hero.jpg + gallery-1..8.jpg
    │   └── rooms/{single,double,deluxe,suite,family}/
    ├── scripts/                             # unsplash-images.mjs & unsplash-manifest.json
    └── src/
        ├── data/roomImages.js               # roomImagesByName, roomImagesByType, getRoomImages, INR/GST helpers
        ├── components/
        │   ├── admin/                       # Admin dashboard
        │   ├── auth/                        # AuthProvider, RequireAuth, RequireAdmin, Login, Register, Profile
        │   ├── bookings/                    # Checkout, BookingForm, BookingSummary, Bookings, MyBookings, FindBooking
        │   ├── common/                      # RoomImage, ServerWakeupBanner, RoomSearch, Skeletons, HotelService
        │   ├── layout/                      # NavBar, HeaderMain, Footer
        │   ├── room/                        # Room, RoomCard, RoomDetails, RoomListing, AddRoom, EditRoom
        │   └── utils/                       # ApiFuntions.js, dayjsConfig.js
        └── test/                            # Vitest + React Testing Library specs
```

---

## Free-Tier Deployment & Limits

| Component | Platform | Setup Notes & Free-Tier Limits |
|---|---|---|
| **Database** | Neon PostgreSQL 16 | `0.5 GB` storage, `100` CU-hrs/month, auto-suspends after `5` min idle. Use direct host (non-pooler) with `?sslmode=require` for Flyway locks. |
| **Backend** | Render Docker Web Service | `512 MB` RAM, `0.1` CPU, `750` hrs/month, sleeps after `15` min idle (`30–60s` cold start handled by `ServerWakeupBanner`). |
| **Frontend** | Vercel Hobby | `100 GB` bandwidth/month. Set Root Directory to `Frontend/lakeSide-hotel`, `VITE_API_URL` as `Config`, and SPA rewrites via `vercel.json`. |
| **Images** | Cloudinary Free | `25` credits/month, max `10 MB`/upload. |
