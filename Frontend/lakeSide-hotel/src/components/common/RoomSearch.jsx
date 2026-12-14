import React, { useEffect, useState } from "react"
import { Form, Button, Row, Col, Container } from "react-bootstrap"
import dayjs from "../utils/dayjsConfig"
import { getAvailableRooms, getRoomTypes } from "../utils/ApiFuntions"
import RoomSearchResults from "./RoomSearchResult"
import RoomCardSkeleton from "./RoomCardSkeleton"

const FALLBACK_ROOM_TYPES = ["Single", "Double", "Deluxe", "Suite", "Family"]

const RoomSearch = () => {
	const [searchQuery, setSearchQuery] = useState({
		checkInDate: "",
		checkOutDate: "",
		roomType: ""
	})

	const [roomTypes, setRoomTypes] = useState(FALLBACK_ROOM_TYPES)
	const [errorMessage, setErrorMessage] = useState("")
	const [availableRooms, setAvailableRooms] = useState([])
	const [isLoading, setIsLoading] = useState(false)
	const [hasSearched, setHasSearched] = useState(false)

	useEffect(() => {
		getRoomTypes()
			.then((types) => {
				if (Array.isArray(types) && types.length > 0) {
					setRoomTypes(types)
				}
			})
			.catch(() => {
				setRoomTypes(FALLBACK_ROOM_TYPES)
			})
	}, [])

	const handleSearch = async (e) => {
		e.preventDefault()
		const checkInMoment = dayjs(searchQuery.checkInDate, "YYYY-MM-DD", true)
		const checkOutMoment = dayjs(searchQuery.checkOutDate, "YYYY-MM-DD", true)

		if (!checkInMoment.isValid() || !checkOutMoment.isValid()) {
			setErrorMessage("Please enter valid check-in and check-out dates.")
			return
		}
		if (checkInMoment.isBefore(dayjs().startOf("day"))) {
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

	const todayStr = dayjs().format("YYYY-MM-DD")

	return (
		<Container className="hero-search-wrapper">
			<div
				className="p-4 p-lg-5 bg-white"
				style={{
					borderRadius: "var(--radius-lg)",
					border: "1px solid var(--color-border)",
					boxShadow: "var(--shadow-card)"
				}}>
				<Form onSubmit={handleSearch}>
					<Row className="g-3 align-items-end">
						<Col xs={12} md={6} lg={3}>
							<Form.Group controlId="searchCheckInDate">
								<Form.Label className="small fw-semibold text-uppercase" style={{ letterSpacing: "0.06em" }}>
									Check-in Date
								</Form.Label>
								<Form.Control
									type="date"
									name="checkInDate"
									value={searchQuery.checkInDate}
									onChange={handleInputChange}
									min={todayStr}
								/>
							</Form.Group>
						</Col>
						<Col xs={12} md={6} lg={3}>
							<Form.Group controlId="searchCheckOutDate">
								<Form.Label className="small fw-semibold text-uppercase" style={{ letterSpacing: "0.06em" }}>
									Check-out Date
								</Form.Label>
								<Form.Control
									type="date"
									name="checkOutDate"
									value={searchQuery.checkOutDate}
									onChange={handleInputChange}
									min={searchQuery.checkInDate || todayStr}
								/>
							</Form.Group>
						</Col>
						<Col xs={12} md={6} lg={3}>
							<Form.Group controlId="searchRoomType">
								<Form.Label className="small fw-semibold text-uppercase" style={{ letterSpacing: "0.06em" }}>
									Room Type
								</Form.Label>
								<Form.Select
									name="roomType"
									value={searchQuery.roomType}
									onChange={handleInputChange}>
									<option value="">All Room Types</option>
									{roomTypes.map((type) => (
										<option key={type} value={type}>
											{type}
										</option>
									))}
								</Form.Select>
							</Form.Group>
						</Col>
						<Col xs={12} md={6} lg={3}>
							<Button type="submit" className="btn-gold w-100 py-2">
								Check Availability
							</Button>
						</Col>
					</Row>
				</Form>

				{errorMessage && (
					<p className="mt-3 mb-0 fw-medium" style={{ color: "var(--color-error)" }}>
						{errorMessage}
					</p>
				)}

				{isLoading ? (
					<div className="mt-4">
						<Row className="g-4">
							<RoomCardSkeleton count={3} />
						</Row>
					</div>
				) : hasSearched && availableRooms.length === 0 && !errorMessage ? (
					<div className="mt-4 p-4 text-center rounded" style={{ backgroundColor: "var(--color-ivory)" }}>
						<p className="mb-2 fw-medium">No rooms available for the selected dates and room type.</p>
						<Button variant="link" className="p-0" onClick={handleClearSearch}>
							Clear dates and try again
						</Button>
					</div>
				) : availableRooms.length > 0 ? (
					<RoomSearchResults
						results={availableRooms}
						onClearSearch={handleClearSearch}
						searchDates={{
							checkInDate: searchQuery.checkInDate,
							checkOutDate: searchQuery.checkOutDate
						}}
					/>
				) : null}
			</div>
		</Container>
	)
}

export default RoomSearch
