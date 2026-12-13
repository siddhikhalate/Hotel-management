CREATE TABLE IF NOT EXISTS roles (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255),
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    password VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id BIGINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS room (
    id BIGSERIAL PRIMARY KEY,
    is_booked BOOLEAN NOT NULL DEFAULT FALSE,
    photo OID,
    room_price NUMERIC(38,2),
    room_type VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS booked_room (
    booking_id BIGSERIAL PRIMARY KEY,
    adults INTEGER,
    children INTEGER,
    confirmation_code VARCHAR(255),
    check_in DATE,
    check_out DATE,
    guest_email VARCHAR(255),
    guest_full_name VARCHAR(255),
    total_guest INTEGER,
    room_id BIGINT REFERENCES room(id) ON DELETE CASCADE
);
