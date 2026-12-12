import React, { useEffect, useState } from "react"
import { getAllRooms } from "../utils/ApiFuntions"
import { Link } from "react-router-dom"
import { Card, Carousel, Col, Container, Row } from "react-bootstrap"
import RoomImage from "./RoomImage"
import { formatINR, getRoomImages } from "../../data/roomImages"

const RoomCarousel = () => {
	const [rooms, setRooms] = useState([])
	const [errorMessage, setErrorMessage] = useState("")
	const [isLoading, setIsLoading] = useState(false)

	useEffect(() => {
		setIsLoading(true)
		getAllRooms()
			.then((data) => {
				setRooms(Array.isArray(data) ? data : [])
				setIsLoading(false)
			})
			.catch((error) => {
				setErrorMessage(error.message)
				setIsLoading(false)
			})
	}, [])

	if (isLoading) {
		return <div className="container py-5 text-center">Loading rooms...</div>
	}
	if (errorMessage) {
		return <div className="container py-4 text-danger">Error: {errorMessage}</div>
	}

	return (
		<section className="bg-ivory py-5">
			<Container>
				<div className="d-flex justify-content-between align-items-center mb-4">
					<h2 className="font-display mb-0">Featured Accommodations</h2>
					<Link to="/browse-all-rooms" className="btn btn-outline-navy btn-sm">
						Browse All Rooms
					</Link>
				</div>

				<Carousel indicators={false}>
					{[...Array(Math.ceil(rooms.length / 4))].map((_, index) => (
						<Carousel.Item key={index}>
							<Row>
								{rooms.slice(index * 4, index * 4 + 4).map((room) => {
									const primaryImage = getRoomImages(room)[0]
									const displayTitle = room.title || room.roomType

									return (
										<Col key={room.id} className="mb-4" xs={12} md={6} lg={3}>
											<Card className="luxury-card h-100 border-0 overflow-hidden">
												<Link to={`/rooms/${room.id}`} className="text-decoration-none">
													<RoomImage
														onlineUrl={primaryImage.onlineUrl}
														localPath={primaryImage.localPath}
														fallbackPath={primaryImage.fallbackPath}
														alt={primaryImage.alt || displayTitle}
														aspectRatio="16 / 10"
														className="luxury-card-img"
													/>
												</Link>
												<Card.Body className="d-flex flex-column">
													<span className="badge-luxury align-self-start mb-2">{room.roomType}</span>
													<Card.Title className="font-display fs-5 mb-1">
														{displayTitle}
													</Card.Title>
													<div className="room-price room-price-accent mb-3">
														{formatINR(room.roomPrice)}{" "}
														<span className="small fw-normal text-muted">/ night</span>
													</div>
													<div className="mt-auto d-flex gap-2">
														<Link to={`/rooms/${room.id}`} className="btn btn-outline-navy btn-sm flex-fill">
															Details
														</Link>
														<Link to={`/book-room/${room.id}`} className="btn btn-navy btn-sm flex-fill">
															Book Now
														</Link>
													</div>
												</Card.Body>
											</Card>
										</Col>
									)
								})}
							</Row>
						</Carousel.Item>
					))}
				</Carousel>
			</Container>
		</section>
	)
}

export default RoomCarousel
