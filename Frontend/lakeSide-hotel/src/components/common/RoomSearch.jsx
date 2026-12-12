import React, { useState } from "react"
import { Form, Button, Row, Col, Container } from "react-bootstrap"
import moment from "moment"
import { getAvailableRooms } from "../utils/ApiFuntions"
import RoomSearchResults from "./RoomSearchResult"
import RoomTypeSelector from "./RoomTypeSelector"

const RoomSearch = () => {
	const [searchQuery, setSearchQuery] = useState({
		checkInDate: "",
		checkOutDate: "",
		roomType: ""
	})

	const [errorMessage, setErrorMessage] = useState("")
	const [availableRooms, setAvailableRooms] = useState([])
	const [isLoading, setIsLoading] = useState(false)
	const [hasSearched, setHasSearched] = useState(false)

	const handleSearch = async (e) => {
		e.preventDefault()
		const checkInMoment = moment(searchQuery.checkInDate, "YYYY-MM-DD", true)
		const checkOutMoment = moment(searchQuery.checkOutDate, "YYYY-MM-DD", true)

		if (!checkInMoment.isValid() || !checkOutMoment.isValid()) {
			setErrorMessage("Please enter valid check-in and check-out dates.")
			return
		}
		if (checkInMoment.isBefore(moment().startOf("day"))) {
			setErrorMessage("Check-in date cannot be in the past.")
			return
		}
		if (!checkOutMoment.isAfter(checkInMoment)) {
			setErrorMessage("Check-out date must be after check-in date.")
			return
		}

		setErrorMessage("")
		setIsLoading(true)
		setHasSearched(true)

		try {
			const response = await getAvailableRooms(
				searchQuery.checkInDate,
				searchQuery.checkOutDate,
				searchQuery.roomType
			)
			setAvailableRooms(Array.isArray(response.data) ? response.data : [])
		} catch (error) {
			setAvailableRooms([])
			setErrorMessage(error.message || "Error searching for available rooms.")
		} finally {
			setIsLoading(false)
		}
	}

	const handleInputChange = (e) => {
		const { name, value } = e.target
		setSearchQuery((prev) => ({ ...prev, [name]: value }))
		setErrorMessage("")
	}

	const handleClearSearch = () => {
		setSearchQuery({
			checkInDate: "",
			checkOutDate: "",
			roomType: ""
		})
		setAvailableRooms([])
		setHasSearched(false)
		setErrorMessage("")
	}

	return (
		<>
			<Container className="shadow mt-n5 mb-5 py-5">
				<Form onSubmit={handleSearch}>
					<Row className="justify-content-center">
						<Col xs={12} md={3}>
							<Form.Group controlId="checkInDate">
								<Form.Label>Check-in Date</Form.Label>
								<Form.Control
									type="date"
									name="checkInDate"
									value={searchQuery.checkInDate}
									onChange={handleInputChange}
									min={moment().format("YYYY-MM-DD")}
								/>
							</Form.Group>
						</Col>
						<Col xs={12} md={3}>
							<Form.Group controlId="checkOutDate">
								<Form.Label>Check-out Date</Form.Label>
								<Form.Control
									type="date"
									name="checkOutDate"
									value={searchQuery.checkOutDate}
									onChange={handleInputChange}
									min={searchQuery.checkInDate || moment().format("YYYY-MM-DD")}
								/>
							</Form.Group>
						</Col>
						<Col xs={12} md={3}>
							<Form.Group controlId="roomType">
								<Form.Label>Room Type</Form.Label>
								<div className="d-flex">
									<RoomTypeSelector
										handleRoomInputChange={handleInputChange}
										newRoom={searchQuery}
									/>
									<Button variant="secondary" type="submit" className="ms-2">
										Search
									</Button>
								</div>
							</Form.Group>
						</Col>
					</Row>
				</Form>

				{isLoading ? (
					<p className="mt-4">Finding available rooms...</p>
				) : hasSearched && availableRooms.length === 0 && !errorMessage ? (
					<p className="mt-4">No rooms available for the selected dates and room type.</p>
				) : availableRooms.length > 0 ? (
					<RoomSearchResults results={availableRooms} onClearSearch={handleClearSearch} />
				) : null}
				{errorMessage && <p className="text-danger mt-3">{errorMessage}</p>}
			</Container>
		</>
	)
}

export default RoomSearch
