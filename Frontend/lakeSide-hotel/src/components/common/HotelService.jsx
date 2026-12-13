import React from "react"
import { Container, Row, Col } from "react-bootstrap"
import {
	FaCar,
	FaConciergeBell,
	FaSpa,
	FaSwimmingPool,
	FaUtensils,
	FaWifi
} from "react-icons/fa"

const AMENITIES = [
	{
		icon: FaSwimmingPool,
		title: "Infinity Lakefront Pool",
		description: "Temperature-controlled infinity pool overlooking calm morning reflections and private cabanas."
	},
	{
		icon: FaUtensils,
		title: "Waterfront Dining",
		description: "Chef-crafted regional Rajasthani and contemporary dishes served on our candlelit terrace."
	},
	{
		icon: FaWifi,
		title: "High-Speed Fiber Wi-Fi",
		description: "Seamless property-wide Wi-Fi and dedicated quiet desks for effortless remote stays."
	},
	{
		icon: FaSpa,
		title: "Ayurvedic Spa & Wellness",
		description: "Restorative botanical therapies, steam suites, and sunrise lakeside yoga sessions."
	},
	{
		icon: FaCar,
		title: "Airport Chauffeur & Valet",
		description: "Complimentary on-site valet parking and private luxury transfers arranged on request."
	},
	{
		icon: FaConciergeBell,
		title: "24/7 Bespoke Concierge",
		description: "Curated sunset boat rides, heritage walks, and round-the-clock in-room dining."
	}
]

const HotelService = () => {
	return (
		<section className="section-spacing bg-white" style={{ borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)" }}>
			<Container>
				<div className="text-center mb-5">
					<span className="section-eyebrow">Hospitality &amp; Comfort</span>
					<h2 className="font-display mb-2" style={{ fontSize: "2.25rem" }}>
						Signature Amenities
					</h2>
					<p className="mx-auto mb-0" style={{ maxWidth: "560px" }}>
						Every stay includes thoughtfully curated experiences crafted for relaxation, convenience, and quiet luxury.
					</p>
				</div>

				<Row className="g-4">
					{AMENITIES.map((item) => {
						const IconComponent = item.icon
						return (
							<Col key={item.title} xs={12} md={6} lg={4}>
								<div className="luxury-card p-4 h-100">
									<div
										className="d-inline-flex align-items-center justify-content-center mb-3"
										style={{
											width: "48px",
											height: "48px",
											borderRadius: "12px",
											backgroundColor: "var(--color-gold-soft)",
											color: "var(--color-gold-hover)",
											fontSize: "1.25rem"
										}}>
										<IconComponent />
									</div>
									<h3 className="font-display mb-2" style={{ fontSize: "1.28rem" }}>
										{item.title}
									</h3>
									<p className="small mb-0">{item.description}</p>
								</div>
							</Col>
						)
					})}
				</Row>
			</Container>
		</section>
	)
}

export default HotelService
