import React, { useEffect, useState } from "react"
import { getAllRooms } from "../utils/ApiFuntions"
import RoomCard from "./RoomCard"
import RoomCardSkeleton from "../common/RoomCardSkeleton"
import { Col, Container, Row } from "react-bootstrap"
import RoomFilter from "../common/RoomFilter"
import RoomPaginator from "../common/RoomPaginator"

const Room = () => {
	const [data, setData] = useState([])
	const [error, setError] = useState(null)
	const [isLoading, setIsLoading] = useState(false)
	const [currentPage, setCurrentPage] = useState(1)
	const [roomsPerPage] = useState(6)
	const [filteredData, setFilteredData] = useState([])

	useEffect(() => {
		setIsLoading(true)
		getAllRooms()
			.then((rooms) => {
				const list = Array.isArray(rooms) ? rooms : []
				setData(list)
				setFilteredData(list)
				setIsLoading(false)
			})
			.catch((err) => {
				setError(err.message)
				setIsLoading(false)
			})
	}, [])

	const handlePageChange = (pageNumber) => {
		setCurrentPage(pageNumber)
	}

	const totalPages = Math.ceil(filteredData.length / roomsPerPage)

	const renderRooms = () => {
		const startIndex = (currentPage - 1) * roomsPerPage
		const endIndex = startIndex + roomsPerPage
		return filteredData
			.slice(startIndex, endIndex)
			.map((room) => <RoomCard key={room.id} room={room} />)
	}

	return (
		<Container>
			<div className="mb-4">
				<span className="section-eyebrow">Accommodations</span>
				<h1 className="font-display mb-2" style={{ fontSize: "2.25rem" }}>
					Rooms &amp; Waterfront Suites
				</h1>
				<p className="mb-0" style={{ maxWidth: "600px" }}>
					Explore our curated collection of rooms designed around calm lake vistas and timeless hospitality.
				</p>
			</div>

			<Row className="align-items-center mb-4">
				<Col md={6} className="mb-3 mb-md-0">
					<RoomFilter data={data} setFilteredData={setFilteredData} />
				</Col>

				<Col md={6} className="d-flex align-items-center justify-content-md-end">
					{totalPages > 1 && (
						<RoomPaginator
							currentPage={currentPage}
							totalPages={totalPages}
							onPageChange={handlePageChange}
						/>
					)}
				</Col>
			</Row>

			{error && <div className="alert alert-danger">{error}</div>}

			<Row className="g-4">
				{isLoading ? (
					<RoomCardSkeleton count={6} />
				) : filteredData.length === 0 ? (
					<Col xs={12}>
						<div className="luxury-card p-5 text-center">
							<h4 className="font-display mb-2">No rooms match this filter</h4>
							<p className="mb-0">Try clearing your filter to view all available accommodations.</p>
						</div>
					</Col>
				) : (
					renderRooms()
				)}
			</Row>

			{totalPages > 1 && (
				<Row className="mt-3">
					<Col className="d-flex justify-content-center">
						<RoomPaginator
							currentPage={currentPage}
							totalPages={totalPages}
							onPageChange={handlePageChange}
						/>
					</Col>
				</Row>
			)}
		</Container>
	)
}

export default Room
