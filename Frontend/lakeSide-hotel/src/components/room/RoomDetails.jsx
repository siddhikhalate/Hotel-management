import React, { useEffect, useState } from "react"
import dayjs from "../utils/dayjsConfig"
import { Col, Container, Form, Row } from "react-bootstrap"
import { Link, useLocation, useNavigate, useParams } from "react-router-dom"
import {
	FaArrowLeft,
	FaBath,
	FaBed,
	FaCar,
	FaCheckCircle,
	FaChevronLeft,
	FaChevronRight,
	FaClock,
	FaCoffee,
	FaConciergeBell,
	FaGlassMartiniAlt,
	FaSnowflake,
	FaSpa,
	FaSwimmingPool,
	FaTshirt,
	FaTv,
	FaUsers,
	FaUtensils,
	FaWater,
	FaWifi
} from "react-icons/fa"
import { getRoomById } from "../utils/ApiFuntions"
import RoomImage from "../common/RoomImage"
import RoomDetailsSkeleton from "../common/RoomDetailsSkeleton"
import { calculateGstEstimate, findRoomCatalogEntry, formatINR, getRoomImages } from "../../data/roomImages"

const DEFAULT_DESCRIPTION =
	"Thoughtfully designed lakeside accommodation blending natural textures, crisp linens, and serene waterfront views for a restorative stay."

const DEFAULT_AMENITIES = [
	"High-Speed Wi-Fi",
	"Breakfast Included",
	"Smart TV",
	"Climate Control",
	"24/7 Concierge"
]

function getAmenityIcon(label) {
	const text = (label || "").toLowerCase()
	if (text.includes("wi-fi") || text.includes("wifi")) return FaWifi
	if (text.includes("breakfast") || text.includes("dining")) return FaUtensils
	if (text.includes("tv")) return FaTv
	if (text.includes("ac") || text.includes("climate")) return FaSnowflake
	if (text.includes("bath") || text.includes("tub") || text.includes("shower")) return FaBath
	if (text.includes("car") || text.includes("chauffeur") || text.includes("parking")) return FaCar
	if (text.includes("pool")) return FaSwimmingPool
	if (text.includes("spa")) return FaSpa
	if (text.includes("coffee")) return FaCoffee
	if (text.includes("mini bar")) return FaGlassMartiniAlt
	if (text.includes("laundry")) return FaTshirt
	if (text.includes("lake") || text.includes("balcony") || text.includes("terrace") || text.includes("veranda")) {
		return FaWater
	}
	if (text.includes("bed") || text.includes("suite") || text.includes("living")) return FaBed
	if (text.includes("concierge") || text.includes("butler") || text.includes("service")) return FaConciergeBell
	return FaCheckCircle
}

const RoomDetails = () => {
	const { roomId } = useParams()
	const location = useLocation()
	const navigate = useNavigate()

	const defaultCheckIn = location.state?.checkInDate || dayjs().add(1, "days").format("YYYY-MM-DD")
	const defaultCheckOut = location.state?.checkOutDate || dayjs().add(2, "days").format("YYYY-MM-DD")

	const [room, setRoom] = useState(null)
	const [isLoading, setIsLoading] = useState(true)
	const [errorMessage, setErrorMessage] = useState("")
	const [activeIndex, setActiveIndex] = useState(0)

	const [checkInDate, setCheckInDate] = useState(defaultCheckIn)
	const [checkOutDate, setCheckOutDate] = useState(defaultCheckOut)
	const [numOfAdults, setNumOfAdults] = useState(location.state?.numOfAdults || 1)
	const [numOfChildren, setNumOfChildren] = useState(location.state?.numOfChildren || 0)

	useEffect(() => {
		let isMounted = true
		setIsLoading(true)
		setActiveIndex(0)

		getRoomById(roomId)
			.then((data) => {
				if (!isMounted) return
				setRoom(data)
				setErrorMessage("")
			})
			.catch((error) => {
				if (!isMounted) return
				setErrorMessage(error.message || "Unable to load room details.")
			})
			.finally(() => {
				if (isMounted) setIsLoading(false)
			})

		return () => {
			isMounted = false
		}
	}, [roomId])

	if (isLoading) {
		return (
			<div className="bg-ivory min-vh-100">
				<RoomDetailsSkeleton />
			</div>
		)
	}

	if (errorMessage || !room) {
		return (
			<section className="bg-ivory py-5">
				<Container>
					<div className="luxury-card p-5 text-center mx-auto" style={{ maxWidth: "560px" }}>
						<h3 className="font-display mb-2">Room Not Found</h3>
						<p className="mb-4" style={{ color: "var(--color-error)" }}>
							{errorMessage || "We could not locate this room."}
						</p>
						<Link to="/browse-all-rooms" className="btn btn-hotel">
							Back to All Rooms
						</Link>
					</div>
				</Container>
			</section>
		)
	}

	const gallery = getRoomImages(room)
	const catalogEntry = findRoomCatalogEntry(room)
	const safeIndex = Math.min(activeIndex, gallery.length - 1)
	const activePhoto = gallery[safeIndex]

	const displayTitle = room.title || catalogEntry?.title || room.roomType
	const displayDescription = room.description || catalogEntry?.description || DEFAULT_DESCRIPTION
	const maxGuests = room.maxGuests || catalogEntry?.maxGuests || 2
	const amenities =
		Array.isArray(room.amenities) && room.amenities.length > 0
			? room.amenities
			: catalogEntry?.amenities || DEFAULT_AMENITIES

	const todayStr = dayjs().format("YYYY-MM-DD")
	const checkInMoment = dayjs(checkInDate, "YYYY-MM-DD", true)
	const checkOutMoment = dayjs(checkOutDate, "YYYY-MM-DD", true)
	const rawNights =
		checkInMoment.isValid() && checkOutMoment.isValid()
			? checkOutMoment.diff(checkInMoment, "days")
			: 0
	const nights = Math.max(rawNights, 0)

	const adultsCount = Math.max(parseInt(numOfAdults, 10) || 0, 0)
	const childrenCount = Math.max(parseInt(numOfChildren, 10) || 0, 0)
	const totalGuests = adultsCount + childrenCount

	let calculatorError = ""
	if (!checkInMoment.isValid() || !checkOutMoment.isValid()) {
		calculatorError = "Please choose valid check-in and check-out dates."
	} else if (checkInMoment.isBefore(dayjs().startOf("day"))) {
		calculatorError = "Check-in date cannot be in the past."
	} else if (rawNights <= 0) {
		calculatorError = "Check-out date must be after check-in date."
	} else if (adultsCount < 1) {
		calculatorError = "At least 1 adult is required."
	} else if (totalGuests > maxGuests) {
		calculatorError = `This room accommodates up to ${maxGuests} ${maxGuests === 1 ? "guest" : "guests"}.`
	}

	const estimate = calculateGstEstimate(room.roomPrice, nights)

	const handlePrev = () => {
		setActiveIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1))
	}

	const handleNext = () => {
		setActiveIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1))
	}

	const handleProceedToBook = (e) => {
		e.preventDefault()
		if (calculatorError) return
		navigate(`/book-room/${room.id}`, {
			state: {
				checkInDate,
				checkOutDate,
				numOfAdults: adultsCount,
				numOfChildren: childrenCount
			}
		})
	}

	const hasVerifiedCredit =
		activePhoto?.credit?.photographer &&
		!activePhoto.credit.photographer.toLowerCase().includes("pending")

	return (
		<section className="bg-ivory py-5">
			<Container>
				<div className="mb-4">
					<Link
						to="/browse-all-rooms"
						className="text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold small"
						style={{ color: "var(--color-navy)" }}>
						<FaArrowLeft />
						Back to All Rooms
					</Link>
				</div>

				<Row className="g-4 align-items-start">
					{/* Left Column: 3-Photo Gallery + Details */}
					<Col lg={7}>
						{/* Main Photo Viewer */}
						<div
							className="position-relative mb-3 overflow-hidden"
							style={{
								borderRadius: "var(--radius-lg)",
								border: "1px solid var(--color-border)",
								boxShadow: "var(--shadow-card)"
							}}>
							<RoomImage
								eager={true}
								onlineUrl={activePhoto.onlineUrl}
								localPath={activePhoto.localPath}
								fallbackPath={activePhoto.fallbackPath}
								alt={activePhoto.alt || displayTitle}
								aspectRatio="16 / 10"
							/>

							{gallery.length > 1 && (
								<>
									<button
										type="button"
										aria-label="Previous room photo"
										onClick={handlePrev}
										className="btn position-absolute top-50 start-0 translate-middle-y ms-3 d-flex align-items-center justify-content-center"
										style={{
											width: "40px",
											height: "40px",
											borderRadius: "50%",
											backgroundColor: "rgba(15, 30, 46, 0.72)",
											color: "#FFFFFF",
											border: "1px solid rgba(255,255,255,0.25)"
										}}>
										<FaChevronLeft />
									</button>
									<button
										type="button"
										aria-label="Next room photo"
										onClick={handleNext}
										className="btn position-absolute top-50 end-0 translate-middle-y me-3 d-flex align-items-center justify-content-center"
										style={{
											width: "40px",
											height: "40px",
											borderRadius: "50%",
											backgroundColor: "rgba(15, 30, 46, 0.72)",
											color: "#FFFFFF",
											border: "1px solid rgba(255,255,255,0.25)"
										}}>
										<FaChevronRight />
									</button>
									<span
										className="position-absolute bottom-0 end-0 m-3 px-3 py-1 small fw-semibold text-white"
										style={{
											backgroundColor: "rgba(15, 30, 46, 0.78)",
											borderRadius: "999px"
										}}>
										{safeIndex + 1} / {gallery.length}
									</span>
								</>
							)}
						</div>

						{/* Thumbnails Strip */}
						<Row className="g-2 mb-2">
							{gallery.map((photo, index) => {
								const isActive = index === safeIndex
								return (
									<Col key={`${photo.localPath}-${index}`} xs={4}>
										<button
											type="button"
											onClick={() => setActiveIndex(index)}
											aria-label={`View photo ${index + 1}`}
											className="p-0 w-100 bg-transparent overflow-hidden"
											style={{
												borderRadius: "10px",
												border: isActive
													? "2.5px solid var(--color-gold)"
													: "2px solid var(--color-border)",
												opacity: isActive ? 1 : 0.75,
												transition: "all 0.25s ease"
											}}>
											<RoomImage
												onlineUrl={photo.onlineUrl}
												localPath={photo.localPath}
												fallbackPath={photo.fallbackPath}
												alt={photo.alt || `${displayTitle} thumbnail ${index + 1}`}
												aspectRatio="16 / 10"
											/>
										</button>
									</Col>
								)
							})}
						</Row>

						{hasVerifiedCredit && (
							<p className="small mb-4" style={{ color: "var(--color-text-body)" }}>
								Photo by {activePhoto.credit.photographer} ({activePhoto.credit.source})
							</p>
						)}

						{/* Room Specs & Description */}
						<div className="luxury-card p-4 mt-3 mb-4">
							<div className="d-flex flex-wrap align-items-center gap-2 mb-3">
								<span className="badge-luxury">{room.roomType}</span>
								<span className="amenity-chip">
									<FaUsers style={{ color: "var(--color-gold)" }} />
									Up to {maxGuests} {maxGuests === 1 ? "Guest" : "Guests"}
								</span>
								<span className="amenity-chip">
									<FaClock style={{ color: "var(--color-gold)" }} />
									Check-in 2:00 PM &middot; Check-out 11:00 AM
								</span>
							</div>

							<h1 className="font-display mb-3" style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}>
								{displayTitle}
							</h1>

							<p className="mb-0" style={{ fontSize: "1.02rem" }}>
								{displayDescription}
							</p>
						</div>

						{/* Amenities Grid */}
						<div className="luxury-card p-4">
							<h3 className="font-display mb-3" style={{ fontSize: "1.4rem" }}>
								In-Room Amenities
							</h3>
							<Row className="g-3">
								{amenities.map((amenity) => {
									const IconComp = getAmenityIcon(amenity)
									return (
										<Col key={amenity} xs={12} sm={6}>
											<div
												className="d-flex align-items-center gap-3 p-3 rounded"
												style={{
													backgroundColor: "var(--color-ivory)",
													border: "1px solid var(--color-border)"
												}}>
												<span
													className="d-inline-flex align-items-center justify-content-center flex-shrink-0"
													style={{
														width: "36px",
														height: "36px",
														borderRadius: "8px",
														backgroundColor: "var(--color-gold-soft)",
														color: "var(--color-gold-hover)"
													}}>
													<IconComp />
												</span>
												<span className="fw-medium" style={{ color: "var(--color-text-heading)" }}>
													{amenity}
												</span>
											</div>
										</Col>
									)
								})}
							</Row>
						</div>
					</Col>

					{/* Right Column: Live Price Calculator */}
					<Col lg={5}>
						<div className="luxury-card p-4 sticky-desktop">
							<div
								className="d-flex justify-content-between align-items-baseline pb-3 mb-3"
								style={{ borderBottom: "1px solid var(--color-border)" }}>
								<div>
									<span className="room-price room-price-accent" style={{ fontSize: "1.75rem" }}>
										{formatINR(room.roomPrice)}
									</span>
									<span className="small ms-1">/ night</span>
								</div>
								<span className="small fw-semibold" style={{ color: "var(--color-success)" }}>
									Free Cancellation
								</span>
							</div>

							<Form onSubmit={handleProceedToBook}>
								<Row className="g-3 mb-3">
									<Col xs={6}>
										<Form.Group controlId="calcCheckInDate">
											<Form.Label className="small fw-semibold text-uppercase">
												Check-in
											</Form.Label>
											<Form.Control
												type="date"
												value={checkInDate}
												min={todayStr}
												onChange={(e) => setCheckInDate(e.target.value)}
												required
											/>
										</Form.Group>
									</Col>
									<Col xs={6}>
										<Form.Group controlId="calcCheckOutDate">
											<Form.Label className="small fw-semibold text-uppercase">
												Check-out
											</Form.Label>
											<Form.Control
												type="date"
												value={checkOutDate}
												min={checkInDate || todayStr}
												onChange={(e) => setCheckOutDate(e.target.value)}
												required
											/>
										</Form.Group>
									</Col>
								</Row>

								<Row className="g-3 mb-3">
									<Col xs={6}>
										<Form.Group controlId="calcAdults">
											<Form.Label className="small fw-semibold text-uppercase">
												Adults
											</Form.Label>
											<Form.Control
												type="number"
												min={1}
												max={maxGuests}
												value={numOfAdults}
												onChange={(e) => setNumOfAdults(e.target.value)}
												required
											/>
										</Form.Group>
									</Col>
									<Col xs={6}>
										<Form.Group controlId="calcChildren">
											<Form.Label className="small fw-semibold text-uppercase">
												Children
											</Form.Label>
											<Form.Control
												type="number"
												min={0}
												max={Math.max(maxGuests - 1, 0)}
												value={numOfChildren}
												onChange={(e) => setNumOfChildren(e.target.value)}
												required
											/>
										</Form.Group>
									</Col>
								</Row>

								{calculatorError && (
									<div
										className="p-2 px-3 rounded mb-3 small fw-medium"
										style={{
											backgroundColor: "rgba(180, 35, 24, 0.08)",
											color: "var(--color-error)"
										}}>
										{calculatorError}
									</div>
								)}

								<div
									className="p-3 rounded mb-3"
									style={{
										backgroundColor: "var(--color-ivory)",
										border: "1px solid var(--color-border)"
									}}>
									<div className="d-flex justify-content-between mb-2 small">
										<span>
											{formatINR(room.roomPrice)} &times; {nights}{" "}
											{nights === 1 ? "night" : "nights"}
										</span>
										<span className="fw-semibold tabular-nums">
											{formatINR(estimate.subtotal)}
										</span>
									</div>
									<div className="d-flex justify-content-between mb-2 small">
										<span>GST (estimate &middot; {estimate.gstRatePercent}%)</span>
										<span className="fw-semibold tabular-nums">
											{formatINR(estimate.gstAmount)}
										</span>
									</div>
									<hr className="my-2" style={{ borderColor: "var(--color-border)" }} />
									<div className="d-flex justify-content-between align-items-baseline">
										<span className="fw-bold" style={{ color: "var(--color-text-heading)" }}>
											Estimated Total
										</span>
										<span className="room-price" style={{ fontSize: "1.35rem" }}>
											{formatINR(estimate.total)}
										</span>
									</div>
								</div>

								<button
									type="submit"
									disabled={Boolean(calculatorError)}
									className="btn btn-hotel w-100 py-3">
									Proceed to Book
								</button>

								<p className="small text-muted mt-2 mb-0" style={{ fontSize: "0.76rem" }}>
									GST (estimate) uses slab rates (5% up to ₹7,500/night, 18% above). Please verify current rates on{" "}
									<a
										href="https://www.cbic-gst.gov.in"
										target="_blank"
										rel="noreferrer"
										style={{ color: "var(--color-navy)" }}>
										cbic-gst.gov.in
									</a>
									.
								</p>
							</Form>
						</div>
					</Col>
				</Row>
			</Container>
		</section>
	)
}

export default RoomDetails
