import React from "react"
import { Col } from "react-bootstrap"

const RoomCardSkeleton = ({ count = 3 }) => {
	return (
		<>
			{Array.from({ length: count }).map((_, index) => (
				<Col key={index} xs={12} md={6} lg={4} className="mb-4">
					<div className="luxury-card h-100 p-0">
						<div className="skeleton-shimmer" style={{ aspectRatio: "16 / 10", borderRadius: 0 }} />
						<div className="p-4">
							<div className="d-flex justify-content-between align-items-center mb-3">
								<div className="skeleton-shimmer" style={{ width: "36%", height: "22px" }} />
								<div className="skeleton-shimmer" style={{ width: "26%", height: "22px" }} />
							</div>
							<div className="skeleton-shimmer mb-2" style={{ width: "78%", height: "28px" }} />
							<div className="skeleton-shimmer mb-3" style={{ width: "45%", height: "24px" }} />
							<div className="d-flex gap-2 mb-4">
								<div className="skeleton-shimmer" style={{ width: "72px", height: "26px", borderRadius: "999px" }} />
								<div className="skeleton-shimmer" style={{ width: "86px", height: "26px", borderRadius: "999px" }} />
								<div className="skeleton-shimmer" style={{ width: "68px", height: "26px", borderRadius: "999px" }} />
							</div>
							<div className="d-flex gap-2">
								<div className="skeleton-shimmer flex-fill" style={{ height: "42px" }} />
								<div className="skeleton-shimmer flex-fill" style={{ height: "42px" }} />
							</div>
						</div>
					</div>
				</Col>
			))}
		</>
	)
}

export default RoomCardSkeleton
