# Architecture & Design Diagrams

All diagrams below map directly to the implemented classes, entities, Flyway migrations, and deployment topology in this repository.

---

## 1. System Architecture

```mermaid
flowchart LR
    Browser["Guest / Admin Browser"] -->|"HTTPS SPA + Route Rewrites"| Vercel["Vercel Hosting (React 18 + Vite)"]
    Browser -->|"Room & Resort Media (CDN -> Local Fallback)"| Unsplash["Unsplash CDN / Local /images Assets"]
    Vercel -->|"REST JSON + Bearer JWT"| Render["Render Docker Container (Spring Boot 3.2.5 :9192)"]
    Render -->|"JPA / HikariCP (SSL) + Flyway V1/V2"| Neon["Neon PostgreSQL 16"]
    Render -->|"Admin Multipart Photo Upload (URL returned)"| Cloudinary["Cloudinary Media API"]
```

---

## 2. Entity-Relationship Diagram

Derived from `User.java`, `Role.java`, `Room.java`, `BookedRoom.java`, and Flyway migrations `V1__init_schema.sql` and `V2__room_image_urls_and_metadata.sql`:

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : "has"
    ROLES ||--o{ USER_ROLES : "assigned_to"
    ROOM ||--o{ ROOM_IMAGES : "gallery"
    ROOM ||--o{ BOOKED_ROOM : "reserved_by"

    USERS {
        bigint id PK
        varchar first_name
        varchar last_name
        varchar email
        varchar password "JsonIgnore"
    }

    ROLES {
        bigint id PK
        varchar name "ROLE_USER | ROLE_ADMIN"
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

## 3. Booking Creation & Double-Booking Prevention Sequence

Derived from `AuthTokenFilter.java`, `BookingController.java`, `BookingService.java`, `RoomRepository.java`, `BookingRepository.java`, and `GlobalExceptionHandler.java`:

```mermaid
sequenceDiagram
    actor Guest
    participant API as "Frontend (ApiFuntions.js)"
    participant Filter as "AuthTokenFilter + JwtUtils"
    participant Ctrl as "BookingController"
    participant Svc as "BookingService (@Transactional)"
    participant RoomRepo as "RoomRepository"
    participant BookRepo as "BookingRepository"
    participant DB as "PostgreSQL"

    Guest->>API: Submit BookingForm (dates, guests)
    API->>Filter: POST /bookings/room/{roomId}/booking + Bearer JWT
    Filter->>Filter: validateToken(jwt) & loadUserByUsername(email)
    Filter->>Ctrl: SecurityContext populated -> saveBooking(...)
    Ctrl->>Svc: saveBooking(roomId, request, authEmail, isAdmin)
    Svc->>Svc: validateBookingRequest() & verify ownership email
    Svc->>RoomRepo: findByIdWithLock(roomId) [PESSIMISTIC_WRITE]
    RoomRepo->>DB: SELECT * FROM room WHERE id = ? FOR UPDATE
    DB-->>RoomRepo: Locked Room row
    Svc->>BookRepo: existsOverlappingBooking(roomId, checkIn, checkOut)
    BookRepo->>DB: check_in < :checkOut AND check_out > :checkIn
    DB-->>BookRepo: boolean hasOverlapInDb

    alt Overlapping booking exists
        Svc-->>Ctrl: throws InvalidBookingRequestException
        Ctrl-->>API: 400 Bad Request (ApiErrorResponse)
        API-->>Guest: Show availability error
    else Room is available
        Svc->>Svc: room.addBooking(bookedRoom) & generate 10-digit code
        Svc->>BookRepo: save(bookedRoom)
        BookRepo->>DB: INSERT booked_room + commit transaction (releases lock)
        Svc-->>Ctrl: return bookingConfirmationCode
        Ctrl-->>API: 200 OK with confirmation code
        API-->>Guest: Navigate to /booking-success
    end
```
