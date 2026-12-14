# REST API Reference

Interactive API documentation is available via Swagger UI when running the backend locally or on Render:

- **Live Swagger UI:** https://hotel-management-mzow.onrender.com/swagger-ui.html
- **Local Swagger UI:** `http://localhost:9192/swagger-ui.html`

---

## Authentication & Error Format

Protected endpoints expect a Bearer JWT in the `Authorization` header:

```http
Authorization: Bearer <token>
```

Error responses (`400`, `401`, `403`, `404`, `409`, `500`) follow the structured `ApiErrorResponse` format from `GlobalExceptionHandler`:

```json
{
  "timestamp": "2026-12-14T11:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Sorry, this room is not available for the selected dates.",
  "path": "/bookings/room/1/booking"
}
```

---

## Endpoints

### Authentication (`AuthController` — `/auth`)

| Method | Path | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register-user` | Public | Register a new `ROLE_USER` account using `RegisterRequest` DTO |
| `POST` | `/auth/login` | Public | Authenticate credentials and return `JwtResponse` (`id`, `email`, `token`, `roles`) |

### Rooms (`RoomController` — `/rooms`)

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/rooms/all-rooms` | Public | List all rooms (`RoomResponse[]`) |
| `GET` | `/rooms/paged` | Public | Paginated & filtered rooms (`page`, `size`, `sortBy`, `sortDir`, `roomType`, `minPrice`, `maxPrice`, `guests`, `checkInDate`, `checkOutDate`) |
| `GET` | `/rooms/room/types` | Public | List distinct room types |
| `GET` | `/rooms/room/{roomId}` | Public | Fetch room details, amenities, and 3-photo gallery |
| `GET` | `/rooms/available-rooms` | Public | Find available rooms (`checkInDate`, `checkOutDate`, optional `roomType`) |
| `POST` | `/rooms/add/new-room` | `ROLE_ADMIN` | Create a room (`MultipartFile photo` via Cloudinary or `photoUrl` / `photoUrls`) |
| `PUT` | `/rooms/update/{roomId}` | `ROLE_ADMIN` | Update room metadata and image URLs |
| `DELETE` | `/rooms/delete/room/{roomId}` | `ROLE_ADMIN` | Delete a room |

### Bookings (`BookingController` — `/bookings`)

| Method | Path | Access | Description |
|---|---|---|---|
| `POST` | `/bookings/room/{roomId}/booking` | Authenticated | Create a booking with `PESSIMISTIC_WRITE` row lock and overlap check |
| `GET` | `/bookings/confirmation/{confirmationCode}` | Owner or `ROLE_ADMIN` | Look up a reservation by confirmation code |
| `GET` | `/bookings/user/{email}/bookings` | Owner or `ROLE_ADMIN` | List reservations for a guest email |
| `DELETE` | `/bookings/booking/{bookingId}/delete` | Owner or `ROLE_ADMIN` | Cancel a reservation |
| `GET` | `/bookings/all-bookings` | `ROLE_ADMIN` | List all reservations ordered newest first |
| `GET` | `/bookings/paged` | `ROLE_ADMIN` | Paginated reservations (`page`, `size`, `sortBy`, `sortDir`) |
| `GET` | `/bookings/admin/stats` | `ROLE_ADMIN` | Dashboard KPIs (`totalRooms`, `occupiedRoomsToday`, `occupancyRatePercent`, `totalBookings`, `activeOrUpcomingBookings`, `totalRevenue`, `revenueByRoomType`) |

### Users (`UserController` — `/users`)

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/users/all` | `ROLE_ADMIN` | List all users (`UserResponse[]`, password hashes omitted) |
| `GET` | `/users/{email}` | Owner or `ROLE_ADMIN` | Fetch user profile by email |
| `DELETE` | `/users/delete/{email}` | Owner or `ROLE_ADMIN` | Delete user account by email |

### Roles (`RoleController` — `/api/roles`)

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/roles/all-roles` | `ROLE_ADMIN` | List all roles (`RoleResponse[]`) |
| `POST` | `/api/roles/create-new-role` | `ROLE_ADMIN` | Create a new role via `RoleRequest` |
| `DELETE` | `/api/roles/delete/{roleId}` | `ROLE_ADMIN` | Delete a role |
| `POST` | `/api/roles/assign-user-to-role` | `ROLE_ADMIN` | Assign role to user (`?userId=&roleId=`) |
| `POST` | `/api/roles/remove-user-from-role` | `ROLE_ADMIN` | Remove role from user (`?userId=&roleId=`) |
| `POST` | `/api/roles/remove-all-users-from-role/{roleId}` | `ROLE_ADMIN` | Detach all users from a role |

### Operations & Documentation

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/actuator/health` | Public | Liveness and readiness health probe |
| `GET` | `/actuator/info` | Public | Application metadata endpoint |
| `GET` | `/swagger-ui.html` | Public | Interactive OpenAPI 3 UI |
