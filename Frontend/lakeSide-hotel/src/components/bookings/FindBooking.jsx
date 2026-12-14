import React, { useState } from "react"
import dayjs from "../utils/dayjsConfig"
import { cancelBooking, getBookingByConfirmationCode } from "../utils/ApiFuntions"

const emptyBookingInfo = {
	id: "",
	bookingConfirmationCode: "",
	room: { id: "", roomType: "" },
	checkInDate: "",
	checkOutDate: "",
	guestFullName: "",
	guestEmail: "",
	numOfAdults: "",
	numOfChildren: "",
	totalNumOfGuest: ""
}

const FindBooking = () => {
	const [confirmationCode, setConfirmationCode] = useState("")
	const [error, setError] = useState(null)
	const [successMessage, setSuccessMessage] = useState("")
	const [isLoading, setIsLoading] = useState(false)
	const [bookingInfo, setBookingInfo] = useState(emptyBookingInfo)
	const [isDeleted, setIsDeleted] = useState(false)

	const handleInputChange = (event) => {
		setConfirmationCode(event.target.value)
	}

	const handleFormSubmit = async (event) => {
		event.preventDefault()
		if (!confirmationCode.trim()) {
			setError("Please enter a confirmation code.")
			return
		}
		setIsLoading(true)
		setError(null)

		try {
			const data = await getBookingByConfirmationCode(confirmationCode)
			setBookingInfo(data)
			setError(null)
		} catch (err) {
			setBookingInfo(emptyBookingInfo)
			setError(err.message)
		} finally {
			setIsLoading(false)
		}
	}

	const handleBookingCancellation = async (bookingId) => {
		try {
			await cancelBooking(bookingId)
			setIsDeleted(true)
			setSuccessMessage("Booking has been cancelled successfully!")
			setBookingInfo(emptyBookingInfo)
			setConfirmationCode("")
			setError(null)
		} catch (err) {
			setError(err.message)
		}
		setTimeout(() => {
			setSuccessMessage("")
			setIsDeleted(false)
		}, 3000)
	}

	return (
		<>
			<div className="container mt-5 d-flex flex-column justify-content-center align-items-center">
				<h2 className="text-center mb-4">Find My Booking</h2>
				<form onSubmit={handleFormSubmit} className="col-md-6">
					<div className="input-group mb-3">
						<input
							className="form-control"
							type="text"
							id="confirmationCode"
							name="confirmationCode"
							value={confirmationCode}
							onChange={handleInputChange}
							placeholder="Enter the booking confirmation code"
						/>

						<button type="submit" className="btn btn-hotel input-group-text">
							Find booking
						</button>
					</div>
				</form>

				{isLoading ? (
					<div>Finding your booking...</div>
				) : error ? (
					<div className="text-danger">Error: {error}</div>
				) : bookingInfo.bookingConfirmationCode ? (
					<div className="col-md-6 mt-4 mb-5">
						<h3>Booking Information</h3>
						<p className="text-success">Confirmation Code: {bookingInfo.bookingConfirmationCode}</p>
						<p>Room Number: {bookingInfo.room?.id}</p>
						<p>Room Type: {bookingInfo.room?.roomType}</p>
						<p>
							Check-in Date:{" "}
							{dayjs(bookingInfo.checkInDate, "YYYY-MM-DD").format("MMM Do, YYYY")}
						</p>
						<p>
							Check-out Date:{" "}
							{dayjs(bookingInfo.checkOutDate, "YYYY-MM-DD").format("MMM Do, YYYY")}
						</p>
						<p>Full Name: {bookingInfo.guestFullName}</p>
						<p>Email Address: {bookingInfo.guestEmail}</p>
						<p>Adults: {bookingInfo.numOfAdults}</p>
						<p>Children: {bookingInfo.numOfChildren}</p>
						<p>Total Guest: {bookingInfo.totalNumOfGuest}</p>

						{!isDeleted && (
							<button
								onClick={() => handleBookingCancellation(bookingInfo.id)}
								className="btn btn-danger">
								Cancel Booking
							</button>
						)}
					</div>
				) : (
					<div>Enter your confirmation code above to look up a booking.</div>
				)}

				{isDeleted && <div className="alert alert-success mt-3 fade show">{successMessage}</div>}
			</div>
		</>
	)
}

export default FindBooking
