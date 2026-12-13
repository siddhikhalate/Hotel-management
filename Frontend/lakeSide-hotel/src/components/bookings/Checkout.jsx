import React, { useEffect, useState } from "react"
import { Col, Container, Row } from "react-bootstrap"
import { Link, useParams } from "react-router-dom"
import { FaArrowLeft, FaCar, FaParking, FaTshirt, FaTv, FaUtensils, FaWifi, FaWineGlassAlt } from "react-icons/fa"
import BookingForm from "./BookingForm"
import RoomImage from "../common/RoomImage"
import { getRoomById } from "../utils/ApiFuntions"
import { findRoomCatalogEntry, formatINR, getRoomImages } from "../../data/roomImages"

const Checkout = () => {
	const [error, setError] = useState(null)
	const [isLoading, setIsLoading] = useState(true)
	const [roomInfo, setRoomInfo] = useState(null)

	const { roomId } = useParams()

	useEffect(() => {
		let isMounted = true
		setIsLoading(true)
		getRoomById(roomId)
			.then((response) => {
				if (!isMounted) return
				setRoomInfo(response)
				setError(null)
			})
			.catch((err) => {
				if (!isMounted) return
				setError(err.message || "Unable to load room information.")
			})
			.finally(() => {
				if (isMounted) setIsLoading(false)
			})

		return () => {
			isMounted = false
		}
	}, [roomId])

	const gallery = roomInfo ? getRoomImages(roomInfo) : []
	const media = roomInfo ? { primary: gallery[0], catalogEntry: findRoomCatalogEntry(roomInfo) } : null
	const displayTitle = roomInfo?.title || media?.catalogEntry?.title || roomInfo?.roomType || "Room"

	return (
		<section className="bg-ivory py-5">
			<Container>
				<div className="mb-4">
					<Link
						to={`/rooms/${roomId}`}
						className="text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold small"
						style={{ color: "var(--color-navy)" }}>
						<FaArrowLeft />
						Back to Room Details
					</Link>
				</div>

				<Row className="g-4 align-items-start">
					<Col lg={4}>
						{isLoading ? (
							<div className="luxury-card p-3">
								<div className="skeleton-shimmer mb-3" style={{ aspectRatio: "16 / 10" }} />
								<div className="skeleton-shimmer mb-2" style={{ height: "24px", width: "70%" }} />
								<div className="skeleton-shimmer" style={{ height: "120px", width: "100%" }} />
							</div>
						) : error ? (
							<div className="alert alert-danger">{error}</div>
						) : (
							<div className="luxury-card overflow-hidden sticky-desktop">
								<RoomImage
									eager={true}
									onlineUrl={media.primary.onlineUrl}
									localPath={media.primary.localPath}
									fallbackPath={media.primary.fallbackPath}
									alt={displayTitle}
									aspectRatio="16 / 10"
								/>
								<div className="p-4">
									<span className="badge-luxury mb-2">{roomInfo.roomType}</span>
									<h3 className="font-display mb-2" style={{ fontSize: "1.35rem" }}>
										{displayTitle}
									</h3>
									<div className="mb-3">
										<span className="room-price room-price-accent">
											{formatINR(roomInfo.roomPrice)}
										</span>
										<span className="small ms-1">/ night</span>
									</div>

									<hr style={{ borderColor: "var(--color-border)" }} />

									<h6 className="small text-uppercase fw-bold mb-3" style={{ letterSpacing: "0.08em" }}>
										Included Services
									</h6>
									<ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
										<li className="d-flex align-items-center gap-2">
											<FaWifi style={{ color: "var(--color-gold)" }} /> High-Speed Wi-Fi
										</li>
										<li className="d-flex align-items-center gap-2">
											<FaTv style={{ color: "var(--color-gold)" }} /> Smart TV &amp; Streaming
										</li>
										<li className="d-flex align-items-center gap-2">
											<FaUtensils style={{ color: "var(--color-gold)" }} /> Complimentary Breakfast
										</li>
										<li className="d-flex align-items-center gap-2">
											<FaWineGlassAlt style={{ color: "var(--color-gold)" }} /> In-Room Refreshments
										</li>
										<li className="d-flex align-items-center gap-2">
											<FaCar style={{ color: "var(--color-gold)" }} /> Chauffeur on Request
										</li>
										<li className="d-flex align-items-center gap-2">
											<FaParking style={{ color: "var(--color-gold)" }} /> Valet Parking
										</li>
										<li className="d-flex align-items-center gap-2">
											<FaTshirt style={{ color: "var(--color-gold)" }} /> Express Laundry
										</li>
									</ul>
								</div>
							</div>
						)}
					</Col>

					<Col lg={8}>
						<BookingForm />
					</Col>
				</Row>
			</Container>
		</section>
	)
}

export default Checkout
