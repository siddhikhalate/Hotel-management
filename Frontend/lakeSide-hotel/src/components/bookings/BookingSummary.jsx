import React, { useState } from "react"
import dayjs from "../utils/dayjsConfig"
import { Button } from "react-bootstrap"
import { formatINR } from "../../data/roomImages"

const BookingSummary = ({ booking, payment, estimate = null, isFormValid, onConfirm }) => {
	const checkInDate = dayjs(booking.checkInDate, "YYYY-MM-DD", true)
	const checkOutDate = dayjs(booking.checkOutDate, "YYYY-MM-DD", true)
	const numberOfDays = checkOutDate.diff(checkInDate, "days")
	const [isProcessingPayment, setIsProcessingPayment] = useState(false)

	const handleConfirmBooking = async () => {
		setIsProcessingPayment(true)
		try {
			await onConfirm()
		} finally {
			setIsProcessingPayment(false)
		}
	}

	const subtotal = estimate ? estimate.subtotal : payment
	const gstAmount = estimate ? estimate.gstAmount : 0
	const gstRatePercent = estimate ? estimate.gstRatePercent : 0
	const totalAmount = estimate ? estimate.total : payment

	return (
		<div className="luxury-card p-4">
			<span className="section-eyebrow">Step 2 of 2</span>
			<h4 className="font-display mb-3">Reservation Summary</h4>

			<div className="d-flex flex-column gap-2 small mb-3">
				<div>
					<span className="text-muted">Guest:</span>{" "}
					<strong>{booking.guestFullName}</strong>
				</div>
				<div>
					<span className="text-muted">Email:</span>{" "}
					<strong>{booking.guestEmail}</strong>
				</div>
				<div>
					<span className="text-muted">Check-in:</span>{" "}
					<strong>{checkInDate.format("MMM Do YYYY")}</strong>
				</div>
				<div>
					<span className="text-muted">Check-out:</span>{" "}
					<strong>{checkOutDate.format("MMM Do YYYY")}</strong>
				</div>
				<div>
					<span className="text-muted">Duration:</span>{" "}
					<strong>
						{numberOfDays} {numberOfDays === 1 ? "night" : "nights"}
					</strong>
				</div>
				<div>
					<span className="text-muted">Guests:</span>{" "}
					<strong>
						{booking.numOfAdults} Adult{Number(booking.numOfAdults) > 1 ? "s" : ""},{" "}
						{booking.numOfChildren || 0} Children
					</strong>
				</div>
			</div>

			{subtotal > 0 ? (
				<>
					<div
						className="p-3 rounded mb-3 small"
						style={{
							backgroundColor: "var(--color-ivory)",
							border: "1px solid var(--color-border)"
						}}>
						<div className="d-flex justify-content-between mb-1">
							<span>Room charges ({numberOfDays} nights)</span>
							<span className="fw-semibold tabular-nums">{formatINR(subtotal)}</span>
						</div>
						{estimate && (
							<div className="d-flex justify-content-between mb-2">
								<span>GST (estimate &middot; {gstRatePercent}%)</span>
								<span className="fw-semibold tabular-nums">{formatINR(gstAmount)}</span>
							</div>
						)}
						<hr className="my-2" style={{ borderColor: "var(--color-border)" }} />
						<div className="d-flex justify-content-between align-items-baseline">
							<span className="fw-bold" style={{ color: "var(--color-text-heading)" }}>
								Estimated Total
							</span>
							<span className="room-price room-price-accent">{formatINR(totalAmount)}</span>
						</div>
					</div>

					{isFormValid && (
						<Button
							className="btn-gold w-100 py-2"
							disabled={isProcessingPayment}
							onClick={handleConfirmBooking}>
							{isProcessingPayment ? (
								<>
									<span
										className="spinner-border spinner-border-sm me-2"
										role="status"
										aria-hidden="true"></span>
									Confirming Booking...
								</>
							) : (
								"Confirm Booking"
							)}
						</Button>
					)}
				</>
			) : (
				<p className="small mb-0" style={{ color: "var(--color-error)" }}>
					Check-out date must be after check-in date.
				</p>
			)}
		</div>
	)
}

export default BookingSummary
