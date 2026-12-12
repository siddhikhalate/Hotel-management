import React from "react"
import { Container } from "react-bootstrap"
import { Link } from "react-router-dom"
import RoomImage from "../common/RoomImage"
import { HOTEL_HERO_IMAGE } from "../../data/roomImages"

const MainHeader = () => {
	return (
		<header
			className="position-relative d-flex align-items-center overflow-hidden"
			style={{ minHeight: "76vh", backgroundColor: "var(--color-navy)" }}>
			<div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
				<RoomImage
					eager={true}
					onlineUrl={HOTEL_HERO_IMAGE.onlineUrl}
					localPath={HOTEL_HERO_IMAGE.localPath}
					fallbackPath={HOTEL_HERO_IMAGE.fallbackPath}
					alt={HOTEL_HERO_IMAGE.alt}
					style={{ width: "100%", height: "100%" }}
				/>
			</div>

			<div
				aria-hidden="true"
				style={{
					position: "absolute",
					inset: 0,
					zIndex: 1,
					background:
						"linear-gradient(135deg, rgba(15, 30, 46, 0.78) 0%, rgba(15, 30, 46, 0.56) 55%, rgba(15, 30, 46, 0.68) 100%)"
				}}
			/>

			<Container className="position-relative py-5 pb-5 text-center text-white" style={{ zIndex: 2, paddingBottom: "4rem" }}>
				<span
					className="d-inline-block text-uppercase fw-semibold mb-3 px-3 py-1"
					style={{
						fontSize: "0.75rem",
						letterSpacing: "0.18em",
						color: "var(--color-gold)",
						backgroundColor: "rgba(15, 30, 46, 0.55)",
						border: "1px solid rgba(198, 156, 77, 0.45)",
						borderRadius: "999px"
					}}>
					Waterfront Sanctuary &middot; Udaipur
				</span>

				<h1
					className="font-display text-white mx-auto mb-3"
					style={{
						fontSize: "clamp(2.35rem, 5.2vw, 4.25rem)",
						fontWeight: 700,
						lineHeight: 1.12,
						maxWidth: "820px"
					}}>
					Serene Luxury on the Water&apos;s Edge
				</h1>

				<p
					className="mx-auto mb-4"
					style={{
						maxWidth: "620px",
						fontSize: "1.08rem",
						color: "rgba(255, 255, 255, 0.9)"
					}}>
					Wake up to tranquil lake reflections, bespoke Indian hospitality, and thoughtfully
					curated suites designed for unhurried stays.
				</p>

				<div className="d-flex flex-wrap justify-content-center gap-3 pb-4">
					<Link to="/browse-all-rooms" className="btn btn-gold px-4 py-3">
						Explore Rooms &amp; Suites
					</Link>
					<Link
						to="/find-booking"
						className="btn px-4 py-3"
						style={{
							color: "#FFFFFF",
							border: "1px solid rgba(255, 255, 255, 0.45)",
							backgroundColor: "rgba(15, 30, 46, 0.35)",
							borderRadius: "var(--radius-sm)",
							fontWeight: 600
						}}>
						Find My Booking
					</Link>
				</div>
			</Container>
		</header>
	)
}

export default MainHeader
