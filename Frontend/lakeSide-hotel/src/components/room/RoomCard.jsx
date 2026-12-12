import React from "react"
import { Col } from "react-bootstrap"
import { Link } from "react-router-dom"
import { FaUsers } from "react-icons/fa"
import RoomImage from "../common/RoomImage"
import { findRoomCatalogEntry, formatINR, getRoomImages } from "../../data/roomImages"

const DEFAULT_AMENITIES = ["High-Speed Wi-Fi", "Breakfast Included", "Climate Control", "24/7 Concierge"]

const RoomCard = ({ room, searchDates = null }) => {
	const gallery = getRoomImages(room)
	const primary = gallery[0]
	const catalogEntry = findRoomCatalogEntry(room)
	const displayTitle = room?.title || catalogEntry?.title || room?.roomType || "Luxury Room"
	const maxGuests = room?.maxGuests || catalogEntry?.maxGuests || 2
	const rawAmenities =
		Array.isArray(room?.amenities) && room.amenities.length > 0
			? room.amenities
			: catalogEntry?.amenities || DEFAULT_AMENITIES

	const visibleAmenities = rawAmenities.slice(0, 4)
	const extraAmenitiesCount = Math.max(rawAmenities.length - 4, 0)

	const bookingState = searchDates
		? { checkInDate: searchDates.checkInDate, checkOutDate: searchDates.checkOutDate }
		: undefined

	return (
		<Col xs={12} md={6} lg={4} className="mb-4 d-flex">
			<article className="luxury-card d-flex flex-column w-100">
				<Link to={`/rooms/${room.id}`} className="text-decoration-none d-block position-relative">
					<RoomImage
						onlineUrl={primary.onlineUrl}
						localPath={primary.localPath}
						fallbackPath={primary.fallbackPath}
						alt={primary.alt || displayTitle}
						aspectRatio="16 / 10"
						className="luxury-card-img"
					/>
					<span
						className="badge-luxury position-absolute"
						style={{
							top: "14px",
							left: "14px",
							backgroundColor: "rgba(255, 255, 255, 0.94)",
							backdropFilter: "blur(6px)"
						}}>
						{room.roomType}
					</span>
				</Link>

				<div className="p-4 d-flex flex-column flex-grow-1">
					<div className="d-flex justify-content-between align-items-center mb-2">
						<span className="small fw-semibold d-inline-flex align-items-center gap-1" style={{ color: "var(--color-text-body)" }}>
							<FaUsers style={{ color: "var(--color-gold)" }} />
							Up to {maxGuests} {maxGuests === 1 ? "Guest" : "Guests"}
						</span>
						<span className="small fw-semibold" style={{ color: "var(--color-success)" }}>
							Instant Booking
						</span>
					</div>

					<Link to={`/rooms/${room.id}`} className="text-decoration-none">
						<h3
							className="font-display mb-2"
							style={{ fontSize: "1.32rem", lineHeight: 1.3 }}>
							{displayTitle}
						</h3>
					</Link>

					<div className="mb-3 d-flex align-items-baseline gap-1">
						<span className="room-price room-price-accent">{formatINR(room.roomPrice)}</span>
						<span className="small" style={{ color: "var(--color-text-body)" }}>
							/ night
						</span>
					</div>

					<div className="d-flex flex-wrap gap-2 mb-4">
						{visibleAmenities.map((amenity) => (
							<span key={amenity} className="amenity-chip">
								{amenity}
							</span>
						))}
						{extraAmenitiesCount > 0 && (
							<span className="amenity-chip" style={{ color: "var(--color-gold-hover)", fontWeight: 600 }}>
								+{extraAmenitiesCount} more
							</span>
						)}
					</div>

					<div className="mt-auto d-flex gap-2 pt-2">
						<Link
							to={`/rooms/${room.id}`}
							state={bookingState}
							className="btn btn-outline-luxury flex-fill text-center">
							View Details
						</Link>
						<Link
							to={`/book-room/${room.id}`}
							state={bookingState}
							className="btn btn-hotel flex-fill text-center">
							Book Now
						</Link>
					</div>
				</div>
			</article>
		</Col>
	)
}

export default RoomCard
