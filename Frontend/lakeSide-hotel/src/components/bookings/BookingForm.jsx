import React, { useEffect, useState } from "react"
import dayjs from "../utils/dayjsConfig"
import { Col, Form, FormControl, Row } from "react-bootstrap"
import { bookRoom, getRoomById } from "../utils/ApiFuntions"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import BookingSummary from "./BookingSummary"
import { calculateGstEstimate } from "../../data/roomImages"

const BookingForm = () => {
	const location = useLocation()
	const prefilled = location.state || {}

	const [validated, setValidated] = useState(false)
	const [isSubmitted, setIsSubmitted] = useState(false)
	const [errorMessage, setErrorMessage] = useState("")
	const [roomPrice, setRoomPrice] = useState(0)

	const currentUser = localStorage.getItem("userId") || ""

	const [booking, setBooking] = useState({
		guestFullName: "",
		guestEmail: currentUser,
		checkInDate: prefilled.checkInDate || "",
		checkOutDate: prefilled.checkOutDate || "",
		numOfAdults: prefilled.numOfAdults ?? 1,
		numOfChildren: prefilled.numOfChildren ?? 0
	})

	const { roomId } = useParams()
	const navigate = useNavigate()

	const handleInputChange = (e) => {
		const { name, value } = e.target
		setBooking((prev) => ({ ...prev, [name]: value }))
		setErrorMessage("")
	}

	useEffect(() => {
		getRoomById(roomId)
			.then((response) => {
				setRoomPrice(response.roomPrice)
			})
			.catch((error) => {
				setErrorMessage(error.message || "Unable to load room details")
			})
	}, [roomId])

	const calculateEstimate = () => {
		const checkInDate = dayjs(booking.checkInDate, "YYYY-MM-DD", true)
		const checkOutDate = dayjs(booking.checkOutDate, "YYYY-MM-DD", true)
		if (!checkInDate.isValid() || !checkOutDate.isValid()) {
			return { nights: 0, subtotal: 0, gstRatePercent: 5, gstAmount: 0, total: 0 }
		}
		const diffInDays = checkOutDate.diff(checkInDate, "days")
		if (diffInDays <= 0) {
			return { nights: 0, subtotal: 0, gstRatePercent: 5, gstAmount: 0, total: 0 }
		}
		return {
			nights: diffInDays,
			...calculateGstEstimate(roomPrice, diffInDays)
		}
	}

	const isGuestCountValid = () => {
		const adultCount = parseInt(booking.numOfAdults, 10)
		const childrenCount = parseInt(booking.numOfChildren || 0, 10)
		if (Number.isNaN(adultCount) || Number.isNaN(childrenCount)) {
			setErrorMessage("Please enter a valid number of guests.")
			return false
		}
		if (adultCount < 1 || childrenCount < 0) {
			setErrorMessage("At least 1 adult is required and children cannot be negative.")
			return false
		}
		if (adultCount + childrenCount > 12) {
			setErrorMessage("Total guests cannot exceed 12 per booking.")
			return false
		}
		return true
	}

	const isCheckOutDateValid = () => {
		const checkIn = dayjs(booking.checkInDate, "YYYY-MM-DD", true)
		const checkOut = dayjs(booking.checkOutDate, "YYYY-MM-DD", true)
		if (!checkIn.isValid() || !checkOut.isValid()) {
			setErrorMessage("Please select valid check-in and check-out dates.")
			return false
		}
		if (checkIn.isBefore(dayjs().startOf("day"))) {
			setErrorMessage("Check-in date cannot be in the past.")
			return false
		}
		if (!checkOut.isAfter(checkIn)) {
			setErrorMessage("Check-out date must be after check-in date.")
			return false
		}
		setErrorMessage("")
		return true
	}

	const handleSubmit = (e) => {
		e.preventDefault()
		const form = e.currentTarget
		if (form.checkValidity() === false || !isGuestCountValid() || !isCheckOutDateValid()) {
			e.stopPropagation()
			setIsSubmitted(false)
		} else {
			setIsSubmitted(true)
		}
		setValidated(true)
	}

	const handleFormSubmit = async () => {
		try {
			const payload = {
				...booking,
				numOfAdults: parseInt(booking.numOfAdults, 10),
				numOfChildren: parseInt(booking.numOfChildren || 0, 10)
			}
			const confirmationCode = await bookRoom(roomId, payload)
			navigate("/booking-success", { state: { message: confirmationCode } })
		} catch (error) {
			navigate("/booking-success", { state: { error: error.message } })
		}
	}

	const todayStr = dayjs().format("YYYY-MM-DD")
	const estimate = calculateEstimate()

	return (
		<Row className="g-4 align-items-start">
			<Col md={isSubmitted ? 7 : 12}>
				<div className="luxury-card p-4">
					<span className="section-eyebrow">Guest Details</span>
					<h2 className="font-display mb-4" style={{ fontSize: "1.65rem" }}>
						Reserve Your Stay
					</h2>

					<Form noValidate validated={validated} onSubmit={handleSubmit}>
						<Form.Group className="mb-3">
							<Form.Label htmlFor="guestFullName" className="small fw-semibold text-uppercase">
								Full Name
							</Form.Label>
							<FormControl
								required
								type="text"
								id="guestFullName"
								name="guestFullName"
								value={booking.guestFullName}
								placeholder="Enter your full name"
								onChange={handleInputChange}
							/>
							<Form.Control.Feedback type="invalid">
								Please enter your full name.
							</Form.Control.Feedback>
						</Form.Group>

						<Form.Group className="mb-3">
							<Form.Label htmlFor="guestEmail" className="small fw-semibold text-uppercase">
								Email
							</Form.Label>
							<FormControl
								required
								type="email"
								id="guestEmail"
								name="guestEmail"
								value={booking.guestEmail}
								placeholder="Enter your email"
								onChange={handleInputChange}
							/>
							<Form.Control.Feedback type="invalid">
								Please enter a valid email address.
							</Form.Control.Feedback>
						</Form.Group>

						<Row className="g-3 mb-3">
							<Col xs={12} sm={6}>
								<Form.Label htmlFor="checkInDate" className="small fw-semibold text-uppercase">
									Check-in Date
								</Form.Label>
								<FormControl
									required
									type="date"
									id="checkInDate"
									name="checkInDate"
									value={booking.checkInDate}
									min={todayStr}
									onChange={handleInputChange}
								/>
								<Form.Control.Feedback type="invalid">
									Please select a check-in date.
								</Form.Control.Feedback>
							</Col>

							<Col xs={12} sm={6}>
								<Form.Label htmlFor="checkOutDate" className="small fw-semibold text-uppercase">
									Check-out Date
								</Form.Label>
								<FormControl
									required
									type="date"
									id="checkOutDate"
									name="checkOutDate"
									value={booking.checkOutDate}
									min={booking.checkInDate || todayStr}
									onChange={handleInputChange}
								/>
								<Form.Control.Feedback type="invalid">
									Please select a check-out date.
								</Form.Control.Feedback>
							</Col>
						</Row>

						<Row className="g-3 mb-3">
							<Col xs={6}>
								<Form.Label htmlFor="numOfAdults" className="small fw-semibold text-uppercase">
									Adults
								</Form.Label>
								<FormControl
									required
									type="number"
									id="numOfAdults"
									name="numOfAdults"
									value={booking.numOfAdults}
									min={1}
									placeholder="1"
									onChange={handleInputChange}
								/>
								<Form.Control.Feedback type="invalid">
									Please select at least 1 adult.
								</Form.Control.Feedback>
							</Col>
							<Col xs={6}>
								<Form.Label htmlFor="numOfChildren" className="small fw-semibold text-uppercase">
									Children
								</Form.Label>
								<FormControl
									required
									type="number"
									id="numOfChildren"
									name="numOfChildren"
									value={booking.numOfChildren}
									placeholder="0"
									min={0}
									onChange={handleInputChange}
								/>
								<Form.Control.Feedback type="invalid">
									Select 0 if no children.
								</Form.Control.Feedback>
							</Col>
						</Row>

						{errorMessage && (
							<div
								className="p-2 px-3 rounded mb-3 small fw-medium"
								style={{
									backgroundColor: "rgba(180, 35, 24, 0.08)",
									color: "var(--color-error)"
								}}>
								{errorMessage}
							</div>
						)}

						<button type="submit" className="btn btn-hotel w-100 py-3 mt-1">
							Review Reservation Summary
						</button>
					</Form>
				</div>
			</Col>

			{isSubmitted && (
				<Col md={5}>
					<BookingSummary
						booking={booking}
						payment={estimate.subtotal}
						estimate={estimate}
						onConfirm={handleFormSubmit}
						isFormValid={validated}
					/>
				</Col>
			)}
		</Row>
	)
}

export default BookingForm
