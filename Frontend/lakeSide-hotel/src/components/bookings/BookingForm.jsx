import React, { useEffect, useState } from "react"
import moment from "moment"
import { Form, FormControl } from "react-bootstrap"
import { bookRoom, getRoomById } from "../utils/ApiFuntions"
import { useNavigate, useParams } from "react-router-dom"
import BookingSummary from "./BookingSummary"

const BookingForm = () => {
	const [validated, setValidated] = useState(false)
	const [isSubmitted, setIsSubmitted] = useState(false)
	const [errorMessage, setErrorMessage] = useState("")
	const [roomPrice, setRoomPrice] = useState(0)

	const currentUser = localStorage.getItem("userId") || ""

	const [booking, setBooking] = useState({
		guestFullName: "",
		guestEmail: currentUser,
		checkInDate: "",
		checkOutDate: "",
		numOfAdults: 1,
		numOfChildren: 0
	})

	const { roomId } = useParams()
	const navigate = useNavigate()

	const handleInputChange = (e) => {
		const { name, value } = e.target
		setBooking((prev) => ({ ...prev, [name]: value }))
		setErrorMessage("")
	}

	const getRoomPriceById = async (id) => {
		try {
			const response = await getRoomById(id)
			setRoomPrice(response.roomPrice)
		} catch (error) {
			setErrorMessage(error.message || "Unable to load room details")
		}
	}

	useEffect(() => {
		getRoomPriceById(roomId)
	}, [roomId])

	const calculatePayment = () => {
		const checkInDate = moment(booking.checkInDate, "YYYY-MM-DD", true)
		const checkOutDate = moment(booking.checkOutDate, "YYYY-MM-DD", true)
		if (!checkInDate.isValid() || !checkOutDate.isValid()) return 0
		const diffInDays = checkOutDate.diff(checkInDate, "days")
		const paymentPerDay = roomPrice ? roomPrice : 0
		return diffInDays > 0 ? diffInDays * paymentPerDay : 0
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
		const checkIn = moment(booking.checkInDate, "YYYY-MM-DD", true)
		const checkOut = moment(booking.checkOutDate, "YYYY-MM-DD", true)
		if (!checkIn.isValid() || !checkOut.isValid()) {
			setErrorMessage("Please select valid check-in and check-out dates.")
			return false
		}
		if (checkIn.isBefore(moment().startOf("day"))) {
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

	const todayStr = moment().format("YYYY-MM-DD")

	return (
		<>
			<div className="container mb-5">
				<div className="row">
					<div className="col-md-6">
						<div className="card card-body mt-5">
							<h4 className="card-title">Reserve Room</h4>

							<Form noValidate validated={validated} onSubmit={handleSubmit}>
								<Form.Group>
									<Form.Label htmlFor="guestFullName" className="hotel-color">
										Fullname
									</Form.Label>
									<FormControl
										required
										type="text"
										id="guestFullName"
										name="guestFullName"
										value={booking.guestFullName}
										placeholder="Enter your fullname"
										onChange={handleInputChange}
									/>
									<Form.Control.Feedback type="invalid">
										Please enter your fullname.
									</Form.Control.Feedback>
								</Form.Group>

								<Form.Group>
									<Form.Label htmlFor="guestEmail" className="hotel-color">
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

								<fieldset style={{ border: "2px" }}>
									<legend>Lodging Period</legend>
									<div className="row">
										<div className="col-6">
											<Form.Label htmlFor="checkInDate" className="hotel-color">
												Check-in date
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
										</div>

										<div className="col-6">
											<Form.Label htmlFor="checkOutDate" className="hotel-color">
												Check-out date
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
										</div>
										{errorMessage && (
											<p className="error-message text-danger mt-2">{errorMessage}</p>
										)}
									</div>
								</fieldset>

								<fieldset style={{ border: "2px" }}>
									<legend>Number of Guests</legend>
									<div className="row">
										<div className="col-6">
											<Form.Label htmlFor="numOfAdults" className="hotel-color">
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
										</div>
										<div className="col-6">
											<Form.Label htmlFor="numOfChildren" className="hotel-color">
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
										</div>
									</div>
								</fieldset>

								<div className="form-group mt-2 mb-2">
									<button type="submit" className="btn btn-hotel">
										Continue
									</button>
								</div>
							</Form>
						</div>
					</div>

					<div className="col-md-4">
						{isSubmitted && (
							<BookingSummary
								booking={booking}
								payment={calculatePayment()}
								onConfirm={handleFormSubmit}
								isFormValid={validated}
							/>
						)}
					</div>
				</div>
			</div>
		</>
	)
}

export default BookingForm
