import React, { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import dayjs from "../utils/dayjsConfig"
import {
	FaBed,
	FaCalendarCheck,
	FaChartLine,
	FaClipboardList,
	FaHotel,
	FaPlusCircle,
	FaRupeeSign
} from "react-icons/fa"
import {
	extractErrorMessage,
	getAdminStats,
	getAllBookings
} from "../utils/ApiFuntions"
import { formatINR } from "../../data/roomImages"

const Admin = () => {
	const [stats, setStats] = useState(null)
	const [recentBookings, setRecentBookings] = useState([])
	const [isLoading, setIsLoading] = useState(true)
	const [error, setError] = useState("")

	useEffect(() => {
		const loadDashboard = async () => {
			setIsLoading(true)
			setError("")
			try {
				const [statsData, bookingsData] = await Promise.all([
					getAdminStats(),
					getAllBookings().catch(() => [])
				])
				setStats(statsData)
				setRecentBookings(Array.isArray(bookingsData) ? bookingsData.slice(0, 5) : [])
			} catch (err) {
				setError(extractErrorMessage(err, "Unable to load admin analytics."))
			} finally {
				setIsLoading(false)
			}
		}

		loadDashboard()
	}, [])

	const totalRevenueNumber = Number(stats?.totalRevenue || 0)

	return (
		<section className="section-padding" style={{ minHeight: "75vh" }}>
			<div className="container">
				<div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
					<div>
						<span className="badge-luxury mb-2">Hotel Operations</span>
						<h1 className="font-display mb-1" style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)" }}>
							Admin Dashboard
						</h1>
						<p className="mb-0" style={{ color: "var(--color-text-body)" }}>
							Live room revenue, today&apos;s occupancy rate, and reservation management.
						</p>
					</div>

					<div className="d-flex flex-wrap gap-2">
						<Link to="/add-room" className="btn btn-gold d-inline-flex align-items-center gap-2">
							<FaPlusCircle />
							Add New Room
						</Link>
						<Link to="/existing-rooms" className="btn btn-navy d-inline-flex align-items-center gap-2">
							<FaBed />
							Manage Rooms
						</Link>
						<Link
							to="/existing-bookings"
							className="btn btn-outline-navy d-inline-flex align-items-center gap-2">
							<FaClipboardList />
							Manage Bookings
						</Link>
					</div>
				</div>

				{error && (
					<div className="alert alert-danger mb-4" role="alert">
						{error}
					</div>
				)}

				{isLoading ? (
					<div className="row g-4 mb-4">
						{[1, 2, 3, 4].map((idx) => (
							<div key={idx} className="col-sm-6 col-xl-3">
								<div className="luxury-card p-4">
									<div className="skeleton-shimmer mb-3" style={{ width: "45%", height: "18px" }} />
									<div className="skeleton-shimmer mb-2" style={{ width: "65%", height: "32px" }} />
									<div className="skeleton-shimmer" style={{ width: "80%", height: "14px" }} />
								</div>
							</div>
						))}
					</div>
				) : (
					stats && (
						<>
							<div className="row g-4 mb-4">
								<div className="col-sm-6 col-xl-3">
									<div className="luxury-card p-4 h-100">
										<div className="d-flex justify-content-between align-items-start mb-2">
											<span className="small fw-semibold text-uppercase" style={{ color: "var(--color-text-body)" }}>
												Total Revenue
											</span>
											<FaRupeeSign size={18} style={{ color: "var(--color-gold)" }} />
										</div>
										<div className="room-price fs-3 fw-bold mb-1" style={{ color: "var(--color-navy)" }}>
											{formatINR(totalRevenueNumber)}
										</div>
										<div className="small" style={{ color: "var(--color-text-body)" }}>
											Across {stats.totalBookings} confirmed {stats.totalBookings === 1 ? "stay" : "stays"}
										</div>
									</div>
								</div>

								<div className="col-sm-6 col-xl-3">
									<div className="luxury-card p-4 h-100">
										<div className="d-flex justify-content-between align-items-start mb-2">
											<span className="small fw-semibold text-uppercase" style={{ color: "var(--color-text-body)" }}>
												Today&apos;s Occupancy
											</span>
											<FaChartLine size={18} style={{ color: "var(--color-gold)" }} />
										</div>
										<div className="room-price fs-3 fw-bold mb-1" style={{ color: "var(--color-navy)" }}>
											{Number(stats.occupancyRatePercent || 0).toFixed(1)}%
										</div>
										<div className="small" style={{ color: "var(--color-text-body)" }}>
											{stats.occupiedRoomsToday} of {stats.totalRooms} rooms occupied today
										</div>
									</div>
								</div>

								<div className="col-sm-6 col-xl-3">
									<div className="luxury-card p-4 h-100">
										<div className="d-flex justify-content-between align-items-start mb-2">
											<span className="small fw-semibold text-uppercase" style={{ color: "var(--color-text-body)" }}>
												Active &amp; Upcoming
											</span>
											<FaCalendarCheck size={18} style={{ color: "var(--color-gold)" }} />
										</div>
										<div className="room-price fs-3 fw-bold mb-1" style={{ color: "var(--color-navy)" }}>
											{stats.activeOrUpcomingBookings}
										</div>
										<div className="small" style={{ color: "var(--color-text-body)" }}>
											Check-out today or later
										</div>
									</div>
								</div>

								<div className="col-sm-6 col-xl-3">
									<div className="luxury-card p-4 h-100">
										<div className="d-flex justify-content-between align-items-start mb-2">
											<span className="small fw-semibold text-uppercase" style={{ color: "var(--color-text-body)" }}>
												Room Inventory
											</span>
											<FaHotel size={18} style={{ color: "var(--color-gold)" }} />
										</div>
										<div className="room-price fs-3 fw-bold mb-1" style={{ color: "var(--color-navy)" }}>
											{stats.totalRooms}
										</div>
										<div className="small" style={{ color: "var(--color-text-body)" }}>
											Listed across {stats.revenueByRoomType?.length || 0} categories
										</div>
									</div>
								</div>
							</div>

							<div className="row g-4">
								<div className="col-lg-6">
									<div className="luxury-card p-4 h-100">
										<div className="d-flex justify-content-between align-items-center mb-3">
											<h2 className="font-display mb-0" style={{ fontSize: "1.35rem" }}>
												Revenue by Room Category
											</h2>
											<Link to="/existing-rooms" className="small fw-semibold">
												View Inventory &rarr;
											</Link>
										</div>

										{stats.revenueByRoomType && stats.revenueByRoomType.length > 0 ? (
											<div className="table-responsive">
												<table className="table align-middle mb-0">
													<thead>
														<tr className="small text-uppercase" style={{ color: "var(--color-text-body)" }}>
															<th>Category</th>
															<th className="text-center">Rooms</th>
															<th className="text-center">Bookings</th>
															<th className="text-end">Revenue</th>
														</tr>
													</thead>
													<tbody>
														{stats.revenueByRoomType.map((row) => {
															const rowRev = Number(row.revenue || 0)
															const sharePct =
																totalRevenueNumber > 0
																	? Math.round((rowRev / totalRevenueNumber) * 100)
																	: 0

															return (
																<tr key={row.roomType}>
																	<td>
																		<div className="fw-semibold">{row.roomType}</div>
																		<div className="progress mt-1" style={{ height: "5px" }}>
																			<div
																				className="progress-bar"
																				role="progressbar"
																				style={{
																					width: `${sharePct}%`,
																					backgroundColor: "var(--color-gold)"
																				}}
																				aria-valuenow={sharePct}
																				aria-valuemin={0}
																				aria-valuemax={100}
																			/>
																		</div>
																	</td>
																	<td className="text-center">{row.roomCount}</td>
																	<td className="text-center">{row.bookingCount}</td>
																	<td className="text-end fw-semibold room-price">
																		{formatINR(rowRev)}
																	</td>
																</tr>
															)
														})}
													</tbody>
												</table>
											</div>
										) : (
											<p className="mb-0" style={{ color: "var(--color-text-body)" }}>
												No room category data yet.
											</p>
										)}
									</div>
								</div>

								<div className="col-lg-6">
									<div className="luxury-card p-4 h-100">
										<div className="d-flex justify-content-between align-items-center mb-3">
											<h2 className="font-display mb-0" style={{ fontSize: "1.35rem" }}>
												Recent Reservations
											</h2>
											<Link to="/existing-bookings" className="small fw-semibold">
												All Bookings &rarr;
											</Link>
										</div>

										{recentBookings.length > 0 ? (
											<div className="table-responsive">
												<table className="table align-middle mb-0">
													<thead>
														<tr className="small text-uppercase" style={{ color: "var(--color-text-body)" }}>
															<th>Guest</th>
															<th>Room</th>
															<th>Stay Dates</th>
															<th className="text-end">Code</th>
														</tr>
													</thead>
													<tbody>
														{recentBookings.map((booking) => (
															<tr key={booking.id}>
																<td>
																	<div className="fw-semibold">{booking.guestFullName}</div>
																	<div className="small text-muted">{booking.guestEmail}</div>
																</td>
																<td>{booking.room?.roomType || "-"}</td>
																<td className="small">
																	{dayjs(booking.checkInDate).format("DD MMM")} &ndash;{" "}
																	{dayjs(booking.checkOutDate).format("DD MMM YY")}
																</td>
																<td className="text-end fw-semibold small">
																	{booking.bookingConfirmationCode}
																</td>
															</tr>
														))}
													</tbody>
												</table>
											</div>
										) : (
											<p className="mb-0" style={{ color: "var(--color-text-body)" }}>
												No bookings recorded yet.
											</p>
										)}
									</div>
								</div>
							</div>
						</>
					)
				)}
			</div>
		</section>
	)
}

export default Admin
