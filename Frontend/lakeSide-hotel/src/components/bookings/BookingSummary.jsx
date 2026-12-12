import React, { useState } from "react"
import moment from "moment"
import { Button } from "react-bootstrap"

const BookingSummary = ({ booking, payment, isFormValid, onConfirm }) => {
	const checkInDate = moment(booking.checkInDate, "YYYY-MM-DD", true)
	const checkOutDate = moment(booking.checkOutDate, "YYYY-MM-DD", true)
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

	return (
		<div className="row">
			<div className="col-md-6"></div>
			<div className="card card-body mt-5">
				<h4 className="card-title hotel-color">Reservation Summary</h4>
				<p>
					Name: <strong>{booking.guestFullName}</strong>
				</p>
				<p>
					Email: <strong>{booking.guestEmail}</strong>
				</p>
				<p>
					Check-in Date: <strong>{checkInDate.format("MMM Do YYYY")}</strong>
				</p>
				<p>
					Check-out Date: <strong>{checkOutDate.format("MMM Do YYYY")}</strong>
				</p>
				<p>
					Number of Days Booked: <strong>{numberOfDays}</strong>
				</p>

				<div>
					<h5 className="hotel-color">Number of Guests</h5>
					<strong>
						Adult{Number(booking.numOfAdults) > 1 ? "s" : ""} : {booking.numOfAdults}
					</strong>
					<p>
						<strong>Children : {booking.numOfChildren || 0}</strong>
					</p>
				</div>

				{payment > 0 ? (
					<>
						<p>
							Total payment: <strong>${payment}</strong>
						</p>

						{isFormValid && (
							<Button
								variant="success"
								disabled={isProcessingPayment}
								onClick={handleConfirmBooking}>
								{isProcessingPayment ? (
									<>
										<span
											className="spinner-border spinner-border-sm me-2"
											role="status"
											aria-hidden="true"></span>
										Processing booking...
									</>
								) : (
									"Confirm Booking & proceed to payment"
								)}
							</Button>
						)}
					</>
				) : (
					<p className="text-danger">Check-out date must be after check-in date.</p>
				)}
			</div>
		</div>
	)
}

export default BookingSummary
