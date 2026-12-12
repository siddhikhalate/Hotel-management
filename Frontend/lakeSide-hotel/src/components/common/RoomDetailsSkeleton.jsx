import React from "react"
import { Col, Container, Row } from "react-bootstrap"

const RoomDetailsSkeleton = () => {
	return (
		<Container className="py-5">
			<Row className="g-4">
				<Col lg={7}>
					<div className="skeleton-shimmer mb-3" style={{ aspectRatio: "16 / 10", borderRadius: "16px" }} />
					<Row className="g-2 mb-4">
						{[0, 1, 2].map((idx) => (
							<Col key={idx} xs={4}>
								<div className="skeleton-shimmer" style={{ aspectRatio: "16 / 10", borderRadius: "10px" }} />
							</Col>
						))}
					</Row>
					<div className="skeleton-shimmer mb-3" style={{ width: "65%", height: "36px" }} />
					<div className="skeleton-shimmer mb-2" style={{ width: "100%", height: "18px" }} />
					<div className="skeleton-shimmer mb-2" style={{ width: "92%", height: "18px" }} />
					<div className="skeleton-shimmer" style={{ width: "78%", height: "18px" }} />
				</Col>
				<Col lg={5}>
					<div className="luxury-card p-4">
						<div className="skeleton-shimmer mb-3" style={{ width: "55%", height: "30px" }} />
						<div className="skeleton-shimmer mb-3" style={{ width: "100%", height: "44px" }} />
						<div className="skeleton-shimmer mb-3" style={{ width: "100%", height: "44px" }} />
						<div className="skeleton-shimmer mb-4" style={{ width: "100%", height: "90px" }} />
						<div className="skeleton-shimmer" style={{ width: "100%", height: "48px" }} />
					</div>
				</Col>
			</Row>
		</Container>
	)
}

export default RoomDetailsSkeleton
