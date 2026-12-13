import React, { useEffect, useState } from "react"
import { Col, Container, Row } from "react-bootstrap"
import { Link, useLocation } from "react-router-dom"
import { FaStar } from "react-icons/fa"
import MainHeader from "../layout/HeaderMain"
import HotelService from "../common/HotelService"
import RoomSearch from "../common/RoomSearch"
import RoomCard from "../room/RoomCard"
import RoomCardSkeleton from "../common/RoomCardSkeleton"
import RoomImage from "../common/RoomImage"
import { getAllRooms } from "../utils/ApiFuntions"
import { HOTEL_GALLERY_IMAGES } from "../../data/roomImages"

const DEMO_REVIEWS = [
	{
		id: "rev-1",
		guestName: "Ananya Sharma",
		city: "Mumbai",
		roomType: "Royal Panoramic Suite",
		rating: 5,
		quote:
			"Watching the sunrise from the suite balcony while having fresh filter coffee felt surreal. The staff remembered every preference."
	},
	{
		id: "rev-2",
		guestName: "Rohan Mehta",
		city: "Bengaluru",
		roomType: "Emerald Lake Deluxe",
		rating: 5,
		quote:
			"Spotless rooms, calming interiors, and effortless check-in. The lakeside dinner terrace is easily the highlight of the property."
	},
	{
		id: "rev-3",
		guestName: "Priya Nair",
		city: "Kochi",
		roomType: "Grand Family Villa Suite",
		rating: 5,
		quote:
			"Booked the family villa for our parents' anniversary — spacious interconnecting rooms, warm service, and peaceful evening walks."
	}
]

const Home = () => {
	const location = useLocation()
	const message = location.state?.message

	const [featuredRooms, setFeaturedRooms] = useState([])
	const [isLoadingRooms, setIsLoadingRooms] = useState(true)
	const [roomsError, setRoomsError] = useState("")

	useEffect(() => {
		let isMounted = true
		setIsLoadingRooms(true)
		getAllRooms()
			.then((data) => {
				if (!isMounted) return
				const list = Array.isArray(data) ? data : []
				setFeaturedRooms(list.slice(0, 6))
				setRoomsError("")
			})
			.catch((error) => {
				if (!isMounted) return
				setRoomsError(error.message || "Unable to load featured rooms.")
			})
			.finally(() => {
				if (isMounted) setIsLoadingRooms(false)
			})
		return () => {
			isMounted = false
		}
	}, [])

	return (
		<div className="bg-ivory">
			{message && (
				<div className="container pt-3">
					<div className="alert alert-warning mb-0">{message}</div>
				</div>
			)}

			<MainHeader />
			<RoomSearch />

			{/* Featured Rooms */}
			<section className="section-spacing">
				<Container>
					<div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
						<div>
							<span className="section-eyebrow">Curated Stays</span>
							<h2 className="font-display mb-1" style={{ fontSize: "2.25rem" }}>
								Featured Rooms &amp; Suites
							</h2>
							<p className="mb-0" style={{ maxWidth: "560px" }}>
								Thoughtfully appointed sanctuaries designed around natural light, plush linens, and tranquil views.
							</p>
						</div>
						<Link to="/browse-all-rooms" className="btn btn-outline-luxury">
							View All Rooms
						</Link>
					</div>

					{roomsError && <div className="alert alert-danger">{roomsError}</div>}

					<Row className="g-4">
						{isLoadingRooms ? (
							<RoomCardSkeleton count={3} />
						) : featuredRooms.length === 0 ? (
							<Col xs={12}>
								<div className="luxury-card p-5 text-center">
									<h4 className="font-display mb-2">Rooms Coming Soon</h4>
									<p className="mb-3">No rooms are listed in the database yet.</p>
									<Link to="/browse-all-rooms" className="btn btn-hotel">
										Browse Rooms
									</Link>
								</div>
							</Col>
						) : (
							featuredRooms.map((room) => <RoomCard key={room.id} room={room} />)
						)}
					</Row>
				</Container>
			</section>

			{/* Amenities */}
			<HotelService />

			{/* Property Gallery */}
			<section className="section-spacing">
				<Container>
					<div className="text-center mb-5">
						<span className="section-eyebrow">Visual Tour</span>
						<h2 className="font-display mb-2" style={{ fontSize: "2.25rem" }}>
							Inside LakeSide Hotel
						</h2>
						<p className="mx-auto mb-0" style={{ maxWidth: "560px" }}>
							A glimpse into our lakeside dining terrace, infinity pool, serene spa, and evening promenade.
						</p>
					</div>

					<Row className="g-3">
						{HOTEL_GALLERY_IMAGES.map((item) => (
							<Col key={item.id} xs={6} md={4} lg={3}>
								<figure className="luxury-card mb-0 h-100 position-relative">
									<RoomImage
										onlineUrl={item.onlineUrl}
										localPath={item.localPath}
										fallbackPath={item.fallbackPath}
										alt={item.caption}
										aspectRatio="4 / 3"
										className="luxury-card-img"
									/>
									<figcaption className="p-3 bg-white">
										<p className="small fw-semibold mb-0" style={{ color: "var(--color-text-heading)" }}>
											{item.caption}
										</p>
									</figcaption>
								</figure>
							</Col>
						))}
					</Row>
				</Container>
			</section>

			{/* Demo Guest Reviews */}
			<section
				className="section-spacing bg-white"
				style={{ borderTop: "1px solid var(--color-border)" }}>
				<Container>
					<div className="text-center mb-5">
						<span className="badge-luxury mb-2">Demo Reviews</span>
						<h2 className="font-display mb-2" style={{ fontSize: "2.25rem" }}>
							Guest Impressions
						</h2>
						<p className="mx-auto mb-0 small" style={{ maxWidth: "540px" }}>
							Sample guest testimonials displayed for portfolio demonstration.
						</p>
					</div>

					<Row className="g-4">
						{DEMO_REVIEWS.map((review) => (
							<Col key={review.id} xs={12} md={4}>
								<div className="luxury-card p-4 h-100 d-flex flex-column">
									<div className="d-flex justify-content-between align-items-center mb-3">
										<div className="d-flex gap-1" style={{ color: "var(--color-gold)" }}>
											{Array.from({ length: review.rating }).map((_, idx) => (
												<FaStar key={idx} />
											))}
										</div>
										<span className="small text-uppercase fw-semibold" style={{ color: "var(--color-text-body)", fontSize: "0.7rem", letterSpacing: "0.08em" }}>
											Demo Review
										</span>
									</div>
									<p className="mb-4 flex-grow-1" style={{ fontStyle: "italic" }}>
										&ldquo;{review.quote}&rdquo;
									</p>
									<div className="pt-3" style={{ borderTop: "1px solid var(--color-border)" }}>
										<div className="fw-bold" style={{ color: "var(--color-text-heading)" }}>
											{review.guestName}
										</div>
										<div className="small" style={{ color: "var(--color-text-body)" }}>
											{review.city} &middot; {review.roomType}
										</div>
									</div>
								</div>
							</Col>
						))}
					</Row>
				</Container>
			</section>
		</div>
	)
}

export default Home
