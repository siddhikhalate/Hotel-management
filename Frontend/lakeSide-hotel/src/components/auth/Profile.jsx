import React, { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import dayjs from "../utils/dayjsConfig"
import {
	FaEnvelope,
	FaIdBadge,
	FaShieldAlt,
	FaTimesCircle,
	FaTrashAlt,
	FaUserCircle
} from "react-icons/fa"
import { useAuth } from "./AuthProvider"
import {
	cancelBooking,
	deleteUser,
	extractErrorMessage,
	getBookingsByUserId,
	getUser
} from "../utils/ApiFuntions"

const Profile = () => {
	const { userEmail, handleLogout } = useAuth()
	const token = localStorage.getItem("token")
	const navigate = useNavigate()

	const [user, setUser] = useState({
		id: "",
		email: "",
		firstName: "",
		lastName: "",
		roles: [{ id: "", name: "" }]
	})
	const [bookings, setBookings] = useState([])
	const [isLoading, setIsLoading] = useState(true)
	const [message, setMessage] = useState("")
	const [errorMessage, setErrorMessage] = useState("")
	const [cancelingBookingId, setCancelingBookingId] = useState(null)
	const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false)

	useEffect(() => {
		const loadProfileData = async () => {
			if (!userEmail) {
				setIsLoading(false)
				return
			}
			setIsLoading(true)
			setErrorMessage("")
			try {
				const [userData, bookingData] = await Promise.all([
					getUser(userEmail, token),
					getBookingsByUserId(userEmail, token).catch(() => [])
				])
				setUser(userData)
				setBookings(Array.isArray(bookingData) ? bookingData : [])
			} catch (error) {
				setErrorMessage(extractErrorMessage(error, "Error loading your profile information."))
			} finally {
				setIsLoading(false)
			}
		}

		loadProfileData()
	}, [userEmail, token])

	const handleCancelBooking = async (bookingId) => {
		setCancelingBookingId(bookingId)
		setMessage("")
		setErrorMessage("")
		try {
			await cancelBooking(bookingId)
			setBookings((prev) => prev.filter((item) => item.id !== bookingId))
			setMessage("Booking cancelled successfully.")
		} catch (error) {
			setErrorMessage(extractErrorMessage(error, "Unable to cancel this booking."))
		} finally {
			setCancelingBookingId(null)
		}
	}

	const handleDeleteAccount = async () => {
		setMessage("")
		setErrorMessage("")
		try {
			const response = await deleteUser(userEmail)
			handleLogout()
			navigate("/", { state: { message: response?.data || "Account deleted successfully." } })
		} catch (error) {
			setErrorMessage(extractErrorMessage(error, "Error deleting account."))
		}
	}

	return (
		<section className="section-padding" style={{ minHeight: "75vh" }}>
			<div className="container">
				{errorMessage && (
					<div className="alert alert-danger" role="alert">
						{errorMessage}
					</div>
				)}
				{message && (
					<div className="alert alert-success" role="alert">
						{message}
					</div>
				)}

				{isLoading ? (
					<div className="luxury-card p-5">
						<div className="skeleton-shimmer mb-3" style={{ width: "40%", height: "32px" }} />
						<div className="skeleton-shimmer mb-2" style={{ width: "65%", height: "20px" }} />
						<div className="skeleton-shimmer" style={{ width: "50%", height: "20px" }} />
					</div>
				) : (
					<div className="row g-4">
						<div className="col-lg-4">
							<div className="luxury-card p-4 h-100">
								<div className="text-center mb-4">
									<div
										className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
										style={{
											width: "84px",
											height: "84px",
											backgroundColor: "var(--color-ivory)",
											border: "2px solid var(--color-gold)",
											color: "var(--color-navy)"
										}}>
										<FaUserCircle size={48} />
									</div>
									<h2 className="font-display mb-1" style={{ fontSize: "1.5rem" }}>
										{user.firstName} {user.lastName}
									</h2>
									<div className="d-flex flex-wrap justify-content-center gap-1 mt-2">
										{user.roles?.map((role) => (
											<span key={role.id || role.name} className="badge-luxury">
												<FaShieldAlt className="me-1" />
												{role.name?.replace("ROLE_", "")}
											</span>
										))}
									</div>
								</div>

								<div className="d-flex flex-column gap-3 small mb-4">
									<div
										className="p-3 rounded"
										style={{ backgroundColor: "var(--color-ivory)", border: "1px solid var(--color-border)" }}>
										<div className="text-muted mb-1 d-flex align-items-center gap-1">
											<FaIdBadge style={{ color: "var(--color-gold)" }} /> Guest ID
										</div>
										<div className="fw-semibold" style={{ color: "var(--color-navy)" }}>
											#{user.id}
										</div>
									</div>

									<div
										className="p-3 rounded"
										style={{ backgroundColor: "var(--color-ivory)", border: "1px solid var(--color-border)" }}>
										<div className="text-muted mb-1 d-flex align-items-center gap-1">
											<FaEnvelope style={{ color: "var(--color-gold)" }} /> Email Address
										</div>
										<div className="fw-semibold text-break" style={{ color: "var(--color-navy)" }}>
											{user.email || userEmail}
										</div>
									</div>
								</div>

								<div className="pt-3" style={{ borderTop: "1px solid var(--color-border)" }}>
									{confirmDeleteAccount ? (
										<div className="p-3 rounded border border-danger bg-light">
											<p className="small text-danger fw-semibold mb-2">
												Permanently close your account? This cannot be undone.
											</p>
											<div className="d-flex gap-2">
												<button
													type="button"
													className="btn btn-sm btn-danger flex-fill"
													onClick={handleDeleteAccount}>
													Confirm Delete
												</button>
												<button
													type="button"
													className="btn btn-sm btn-outline-secondary flex-fill"
													onClick={() => setConfirmDeleteAccount(false)}>
													Cancel
												</button>
											</div>
										</div>
									) : (
										<button
											type="button"
											className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
											onClick={() => setConfirmDeleteAccount(true)}>
											<FaTrashAlt />
											Close Account
										</button>
									)}
								</div>
							</div>
						</div>

						<div className="col-lg-8">
							<div className="luxury-card p-4 h-100">
								<div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
									<div>
										<span className="badge-luxury mb-1">Stay History</span>
										<h3 className="font-display mb-0">Your Reservations</h3>
									</div>
									<Link to="/my-bookings" className="btn btn-sm btn-gold">
										Open Full My Bookings View
									</Link>
								</div>

								{bookings.length > 0 ? (
									<div className="table-responsive">
										<table className="table align-middle mb-0">
											<thead>
												<tr className="small text-uppercase" style={{ color: "var(--color-text-body)" }}>
													<th>Confirmation</th>
													<th>Room</th>
													<th>Check-in</th>
													<th>Check-out</th>
													<th>Status</th>
													<th className="text-end">Action</th>
												</tr>
											</thead>
											<tbody>
												{bookings.map((booking) => {
													const isCompleted = dayjs(booking.checkOutDate, "YYYY-MM-DD").isSameOrBefore(
														dayjs().startOf("day")
													)
													const isCheckedIn =
														dayjs(booking.checkInDate, "YYYY-MM-DD").isSameOrBefore(
															dayjs().startOf("day")
														) && !isCompleted
													const statusLabel = isCompleted
														? "Completed"
														: isCheckedIn
														? "Checked In"
														: "Upcoming"

													return (
														<tr key={booking.id}>
															<td className="fw-semibold">{booking.bookingConfirmationCode}</td>
															<td>
																<div className="fw-semibold">
																	{booking.room?.title || booking.room?.roomType || "Suite"}
																</div>
																<div className="small text-muted">{booking.room?.roomType}</div>
															</td>
															<td>{dayjs(booking.checkInDate).format("DD MMM YYYY")}</td>
															<td>{dayjs(booking.checkOutDate).format("DD MMM YYYY")}</td>
															<td>
																<span
																	className={`badge ${
																		isCompleted
																			? "text-bg-light border text-dark"
																			: isCheckedIn
																			? "text-bg-success"
																			: "text-bg-primary"
																	}`}>
																	{statusLabel}
																</span>
															</td>
															<td className="text-end">
																{!isCompleted ? (
																	<button
																		type="button"
																		className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
																		disabled={cancelingBookingId === booking.id}
																		onClick={() => handleCancelBooking(booking.id)}>
																		<FaTimesCircle />
																		{cancelingBookingId === booking.id ? "Cancelling..." : "Cancel"}
																	</button>
																) : (
																	<Link
																		to={`/rooms/${booking.room?.id}`}
																		className="btn btn-sm btn-outline-navy">
																		Book Again
																	</Link>
																)}
															</td>
														</tr>
													)
												})}
											</tbody>
										</table>
									</div>
								) : (
									<div className="text-center py-5">
										<p className="mb-3" style={{ color: "var(--color-text-body)" }}>
											You have not made any reservations yet.
										</p>
										<Link to="/browse-all-rooms" className="btn btn-navy">
											Explore Rooms
										</Link>
									</div>
								)}
							</div>
						</div>
					</div>
				)}
			</div>
		</section>
	)
}

export default Profile
