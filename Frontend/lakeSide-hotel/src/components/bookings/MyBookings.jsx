import React, { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import dayjs from "../utils/dayjsConfig"
import {
	FaCalendarAlt,
	FaCheckCircle,
	FaDoorOpen,
	FaHashtag,
	FaTimesCircle,
	FaUsers
} from "react-icons/fa"
import { useAuth } from "../auth/AuthProvider"
import {
	cancelBooking,
	extractErrorMessage,
	getBookingsByUserId
} from "../utils/ApiFuntions"
import RoomImage from "../common/RoomImage"
import { calculateGstEstimate, findRoomCatalogEntry, formatINR, getRoomImages } from "../../data/roomImages"

const getStayStatus = (checkInDate, checkOutDate) => {
	const today = dayjs().startOf("day")
	const checkIn = dayjs(checkInDate, "YYYY-MM-DD").startOf("day")
	const checkOut = dayjs(checkOutDate, "YYYY-MM-DD").startOf("day")

	if (!checkIn.isValid() || !checkOut.isValid()) {
		return { label: "Reserved", badgeClass: "text-bg-secondary", isPast: false }
	}
	if (checkOut.isSameOrBefore(today)) {
		return { label: "Completed", badgeClass: "text-bg-light border text-dark", isPast: true }
	}
	if (checkIn.isSameOrBefore(today) && checkOut.isAfter(today)) {
		return { label: "Checked In", badgeClass: "text-bg-success", isPast: false }
	}
	return { label: "Upcoming", badgeClass: "text-bg-primary", isPast: false }
}

const MyBookings = () => {
	const { userEmail } = useAuth()
	const [bookings, setBookings] = useState([])
	const [isLoading, setIsLoading] = useState(true)
	const [errorMessage, setErrorMessage] = useState("")
	const [successMessage, setSuccessMessage] = useState("")
	const [filterTab, setFilterTab] = useState("all")
	const [confirmingCancelId, setConfirmingCancelId] = useState(null)
	const [cancelingId, setCancelingId] = useState(null)

	const fetchMyBookings = async () => {
		if (!userEmail) {
			setIsLoading(false)
			return
		}
		setIsLoading(true)
		setErrorMessage("")
		try {
			const data = await getBookingsByUserId(userEmail)
			setBookings(Array.isArray(data) ? data : [])
		} catch (error) {
			setErrorMessage(extractErrorMessage(error, "Unable to load your bookings right now."))
		} finally {
			setIsLoading(false)
		}
	}

	useEffect(() => {
		fetchMyBookings()
	}, [userEmail])

	const handleConfirmCancel = async (bookingId) => {
		setCancelingId(bookingId)
		setErrorMessage("")
		setSuccessMessage("")
		try {
			await cancelBooking(bookingId)
			setBookings((prev) => prev.filter((item) => item.id !== bookingId))
			setSuccessMessage("Your reservation has been cancelled successfully.")
			setConfirmingCancelId(null)
		} catch (error) {
			setErrorMessage(extractErrorMessage(error, "Failed to cancel reservation."))
		} finally {
			setCancelingId(null)
		}
	}

	const filteredBookings = useMemo(() => {
		return bookings.filter((booking) => {
			const status = getStayStatus(booking.checkInDate, booking.checkOutDate)
			if (filterTab === "upcoming") return status.label === "Upcoming" || status.label === "Checked In"
			if (filterTab === "completed") return status.isPast
			return true
		})
	}, [bookings, filterTab])

	const upcomingCount = useMemo(
		() => bookings.filter((b) => !getStayStatus(b.checkInDate, b.checkOutDate).isPast).length,
		[bookings]
	)

	return (
		<section className="section-padding" style={{ minHeight: "75vh" }}>
			<div className="container">
				<div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
					<div>
						<span className="badge-luxury mb-2">Guest Reservations</span>
						<h1 className="font-display mb-1" style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)" }}>
							My Bookings
						</h1>
						<p className="mb-0" style={{ color: "var(--color-text-body)" }}>
							Review your upcoming stays, confirmation codes, and manage cancellations for{" "}
							<span className="fw-semibold" style={{ color: "var(--color-navy)" }}>
								{userEmail}
							</span>
							.
						</p>
					</div>
					<div className="d-flex flex-wrap gap-2">
						<Link to="/browse-all-rooms" className="btn btn-gold">
							Explore More Rooms
						</Link>
						<Link to="/profile" className="btn btn-outline-navy">
							Account Profile
						</Link>
					</div>
				</div>

				{successMessage && (
					<div className="alert alert-success d-flex align-items-center gap-2" role="alert">
						<FaCheckCircle />
						<span>{successMessage}</span>
					</div>
				)}
				{errorMessage && (
					<div className="alert alert-danger" role="alert">
						{errorMessage}
					</div>
				)}

				<div className="d-flex flex-wrap gap-2 mb-4">
					<button
						type="button"
						className={`btn btn-sm ${filterTab === "all" ? "btn-navy" : "btn-outline-navy"}`}
						onClick={() => setFilterTab("all")}>
						All ({bookings.length})
					</button>
					<button
						type="button"
						className={`btn btn-sm ${filterTab === "upcoming" ? "btn-navy" : "btn-outline-navy"}`}
						onClick={() => setFilterTab("upcoming")}>
						Active &amp; Upcoming ({upcomingCount})
					</button>
					<button
						type="button"
						className={`btn btn-sm ${filterTab === "completed" ? "btn-navy" : "btn-outline-navy"}`}
						onClick={() => setFilterTab("completed")}>
						Completed ({bookings.length - upcomingCount})
					</button>
				</div>

				{isLoading ? (
					<div className="row g-4">
						{[1, 2].map((item) => (
							<div key={item} className="col-12">
								<div className="luxury-card p-4">
									<div className="row g-4 align-items-center">
										<div className="col-md-4 col-lg-3">
											<div className="skeleton-shimmer rounded" style={{ aspectRatio: "16 / 10" }} />
										</div>
										<div className="col-md-8 col-lg-9">
											<div className="skeleton-shimmer mb-2" style={{ width: "35%", height: "24px" }} />
											<div className="skeleton-shimmer mb-3" style={{ width: "55%", height: "28px" }} />
											<div className="skeleton-shimmer" style={{ width: "80%", height: "18px" }} />
										</div>
									</div>
								</div>
							</div>
						))}
					</div>
				) : filteredBookings.length === 0 ? (
					<div className="luxury-card p-5 text-center">
						<FaDoorOpen size={36} className="mb-3" style={{ color: "var(--color-gold)" }} />
						<h3 className="font-display mb-2">No reservations found</h3>
						<p className="mb-4 mx-auto" style={{ color: "var(--color-text-body)", maxWidth: "460px" }}>
							{filterTab === "all"
								? "You haven't booked a room at LakeSide Hotel yet. Browse our curated lakeside rooms and suites to reserve your stay."
								: "No bookings match this filter right now."}
						</p>
						<Link to="/browse-all-rooms" className="btn btn-navy">
							Browse Available Rooms
						</Link>
					</div>
				) : (
					<div className="d-flex flex-column gap-4">
						{filteredBookings.map((booking) => {
							const room = booking.room || {}
							const gallery = getRoomImages(room)
							const media = { primary: gallery[0], catalogEntry: findRoomCatalogEntry(room) }
							const nights = Math.max(
								dayjs(booking.checkOutDate, "YYYY-MM-DD").diff(
									dayjs(booking.checkInDate, "YYYY-MM-DD"),
									"days"
								),
								1
							)
							const pricing = calculateGstEstimate(room.roomPrice || 0, nights)
							const stayStatus = getStayStatus(booking.checkInDate, booking.checkOutDate)
							const displayTitle = room.title || media.catalogEntry?.title || room.roomType || "Luxury Room"

							return (
								<div key={booking.id} className="luxury-card overflow-hidden">
									<div className="row g-0 align-items-stretch">
										<div className="col-md-4 col-lg-3">
											<RoomImage
												onlineUrl={media.primary.onlineUrl}
												localPath={media.primary.localPath}
												fallbackPath={media.primary.fallbackPath}
												alt={displayTitle}
												aspectRatio="16 / 11"
												style={{ height: "100%", minHeight: "190px" }}
											/>
										</div>
										<div className="col-md-8 col-lg-9 p-4 d-flex flex-column justify-content-between">
											<div>
												<div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
													<div className="d-flex flex-wrap align-items-center gap-2">
														<span className={`badge ${stayStatus.badgeClass} px-3 py-2`}>
															{stayStatus.label}
														</span>
														<span className="badge-luxury">{room.roomType || "Suite"}</span>
													</div>
													<span
														className="small fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded"
														style={{
															backgroundColor: "var(--color-ivory)",
															border: "1px solid var(--color-border)",
															color: "var(--color-navy)"
														}}>
														<FaHashtag size={11} style={{ color: "var(--color-gold)" }} />
														{booking.bookingConfirmationCode}
													</span>
												</div>

												<h3 className="font-display mb-2" style={{ fontSize: "1.4rem" }}>
													{displayTitle}
												</h3>

												<div className="row g-3 small mb-3" style={{ color: "var(--color-text-body)" }}>
													<div className="col-sm-6 col-lg-4 d-flex align-items-center gap-2">
														<FaCalendarAlt style={{ color: "var(--color-gold)" }} />
														<div>
															<div className="fw-semibold text-dark">
																{dayjs(booking.checkInDate).format("DD MMM YYYY")} &rarr;{" "}
																{dayjs(booking.checkOutDate).format("DD MMM YYYY")}
															</div>
															<div>
																{nights} {nights === 1 ? "night" : "nights"}
															</div>
														</div>
													</div>
													<div className="col-sm-6 col-lg-4 d-flex align-items-center gap-2">
														<FaUsers style={{ color: "var(--color-gold)" }} />
														<div>
															<div className="fw-semibold text-dark">{booking.guestFullName}</div>
															<div>
																{booking.numOfAdults} {booking.numOfAdults === 1 ? "Adult" : "Adults"}
																{booking.numOfChildren > 0
																	? `, ${booking.numOfChildren} ${
																			booking.numOfChildren === 1 ? "Child" : "Children"
																	  }`
																	: ""}
															</div>
														</div>
													</div>
													<div className="col-lg-4 d-flex flex-column justify-content-center text-lg-end">
														<div className="room-price fs-5 fw-bold" style={{ color: "var(--color-navy)" }}>
															{formatINR(pricing.total)}
														</div>
														<div>
															Incl. {pricing.gstRatePercent}% GST (estimate)
														</div>
													</div>
												</div>
											</div>

											<div
												className="pt-3 d-flex flex-wrap justify-content-between align-items-center gap-2"
												style={{ borderTop: "1px solid var(--color-border)" }}>
												<div className="d-flex flex-wrap gap-2">
													{room.id && (
														<Link to={`/rooms/${room.id}`} className="btn btn-sm btn-outline-navy">
															View Room Details
														</Link>
													)}
													<Link to="/find-booking" className="btn btn-sm btn-light border">
														Lookup Receipt
													</Link>
												</div>

												{!stayStatus.isPast && (
													<div>
														{confirmingCancelId === booking.id ? (
															<div className="d-flex align-items-center gap-2">
																<span className="small text-danger fw-semibold">
																	Cancel this stay?
																</span>
																<button
																	type="button"
																	className="btn btn-sm btn-danger"
																	disabled={cancelingId === booking.id}
																	onClick={() => handleConfirmCancel(booking.id)}>
																	{cancelingId === booking.id ? "Cancelling..." : "Yes, Cancel"}
																</button>
																<button
																	type="button"
																	className="btn btn-sm btn-outline-secondary"
																	disabled={cancelingId === booking.id}
																	onClick={() => setConfirmingCancelId(null)}>
																	Keep
																</button>
															</div>
														) : (
															<button
																type="button"
																className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
																onClick={() => setConfirmingCancelId(booking.id)}>
																<FaTimesCircle />
																Cancel Booking
															</button>
														)}
													</div>
												)}
											</div>
										</div>
									</div>
								</div>
							)
						})}
					</div>
				)}
			</div>
		</section>
	)
}

export default MyBookings
