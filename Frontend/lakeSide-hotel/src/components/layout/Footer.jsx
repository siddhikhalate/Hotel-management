import React from "react"
import { Col, Container, Row } from "react-bootstrap"
import { Link } from "react-router-dom"
import { HOTEL_GALLERY_IMAGES, HOTEL_HERO_IMAGE, ROOM_CATALOG_DATA } from "../../data/roomImages"

const Footer = () => {
	const currentYear = new Date().getFullYear()

	const allMedia = [
		HOTEL_HERO_IMAGE,
		...HOTEL_GALLERY_IMAGES,
		...ROOM_CATALOG_DATA.flatMap((room) => room.images || [])
	]

	const verifiedCredits = Array.from(
		new Set(
			allMedia
				.map((item) => item?.credit?.photographer)
				.filter(
					(name) =>
						name &&
						!name.toLowerCase().includes("pending") &&
						!name.toLowerCase().includes("replace")
				)
		)
	)

	return (
		<footer
			className="footer pt-5 pb-4 mt-auto"
			style={{ borderTop: "2px solid rgba(198, 156, 77, 0.35)" }}>
			<Container>
				<Row className="g-4 pb-4" style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>
					<Col xs={12} md={6} lg={4}>
						<h5 className="font-display text-white mb-3" style={{ fontSize: "1.45rem" }}>
							<span style={{ color: "var(--color-gold)" }}>LakeSide</span> Hotel
						</h5>
						<p className="small mb-3" style={{ color: "#C8D1DC", maxWidth: "320px" }}>
							A serene waterfront sanctuary offering handcrafted rooms, lakeside dining, and
							unhurried hospitality.
						</p>
						<p className="small mb-0" style={{ color: "#9FB0C3" }}>
							Check-in: 2:00 PM &middot; Check-out: 11:00 AM
						</p>
					</Col>

					<Col xs={6} md={3} lg={2}>
						<h6 className="text-uppercase small fw-bold mb-3" style={{ color: "var(--color-gold)", letterSpacing: "0.1em" }}>
							Explore
						</h6>
						<ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
							<li>
								<Link to="/" className="text-decoration-none" style={{ color: "#D8DEE6" }}>
									Home
								</Link>
							</li>
							<li>
								<Link to="/browse-all-rooms" className="text-decoration-none" style={{ color: "#D8DEE6" }}>
									Rooms &amp; Suites
								</Link>
							</li>
							<li>
								<Link to="/find-booking" className="text-decoration-none" style={{ color: "#D8DEE6" }}>
									Find Booking
								</Link>
							</li>
							<li>
								<Link to="/profile" className="text-decoration-none" style={{ color: "#D8DEE6" }}>
									My Profile
								</Link>
							</li>
						</ul>
					</Col>

					<Col xs={6} md={3} lg={3}>
						<h6 className="text-uppercase small fw-bold mb-3" style={{ color: "var(--color-gold)", letterSpacing: "0.1em" }}>
							Concierge (Demo)
						</h6>
						<ul className="list-unstyled d-flex flex-column gap-2 small mb-0" style={{ color: "#D8DEE6" }}>
							<li>Pichola Waterfront Road, Udaipur</li>
							<li>+91 294 555 0140</li>
							<li>reservations@lakesidehotel.demo</li>
						</ul>
					</Col>

					<Col xs={12} md={12} lg={3}>
						<h6 className="text-uppercase small fw-bold mb-3" style={{ color: "var(--color-gold)", letterSpacing: "0.1em" }}>
							Photo Credits
						</h6>
						{verifiedCredits.length > 0 ? (
							<p className="small mb-0" style={{ color: "#C8D1DC" }}>
								Photography via Unsplash &amp; Pexels (free license):{" "}
								{verifiedCredits.slice(0, 6).join(", ")}
								{verifiedCredits.length > 6 ? ` +${verifiedCredits.length - 6} more` : ""}.
							</p>
						) : (
							<p className="small mb-0" style={{ color: "#C8D1DC" }}>
								Free-license Unsplash &amp; Pexels photography credits are tracked in{" "}
								<code style={{ color: "var(--color-gold)" }}>src/data/roomImages.js</code>.
							</p>
						)}
					</Col>
				</Row>

				<div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-3 gap-2 small" style={{ color: "#9FB0C3" }}>
					<span>&copy; {currentYear} LakeSide Hotel. All rights reserved.</span>
					<span>Portfolio Demo &middot; Rates in INR (₹)</span>
				</div>
			</Container>
		</footer>
	)
}

export default Footer
