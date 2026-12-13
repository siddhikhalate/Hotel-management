-- Replace binary LOB/OID room photo storage with cloud URLs and room gallery/metadata
ALTER TABLE room DROP COLUMN IF EXISTS photo;

ALTER TABLE room ADD COLUMN IF NOT EXISTS photo_url VARCHAR(1000);
ALTER TABLE room ADD COLUMN IF NOT EXISTS title VARCHAR(150);
ALTER TABLE room ADD COLUMN IF NOT EXISTS description VARCHAR(2000);
ALTER TABLE room ADD COLUMN IF NOT EXISTS max_guests INTEGER NOT NULL DEFAULT 2;
ALTER TABLE room ADD COLUMN IF NOT EXISTS amenities VARCHAR(1000);

CREATE TABLE IF NOT EXISTS room_images (
    room_id BIGINT NOT NULL REFERENCES room(id) ON DELETE CASCADE,
    image_url VARCHAR(1000) NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_room_images_room_id ON room_images(room_id);
CREATE INDEX IF NOT EXISTS idx_booked_room_dates ON booked_room(room_id, check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_booked_room_email ON booked_room(guest_email);
CREATE INDEX IF NOT EXISTS idx_booked_room_code ON booked_room(confirmation_code);
