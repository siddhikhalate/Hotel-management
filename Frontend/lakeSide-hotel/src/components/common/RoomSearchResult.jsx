import React, { useState } from "react"
import RoomCard from "../room/RoomCard"
import { Button, Row } from "react-bootstrap"
import RoomPaginator from "./RoomPaginator"

const RoomSearchResults = ({ results, onClearSearch, searchDates = null }) => {
	const [currentPage, setCurrentPage] = useState(1)
	const resultsPerPage = 3
	const totalResults = results.length
	const totalPages = Math.ceil(totalResults / resultsPerPage)

	const handlePageChange = (pageNumber) => {
		setCurrentPage(pageNumber)
	}

	const startIndex = (currentPage - 1) * resultsPerPage
	const endIndex = startIndex + resultsPerPage
	const paginatedResults = results.slice(startIndex, endIndex)

	return (
		<>
			{results.length > 0 && (
				<div className="mt-4 pt-4" style={{ borderTop: "1px solid var(--color-border)" }}>
					<div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
						<h4 className="font-display mb-0">
							Available Rooms ({totalResults})
						</h4>
						<Button className="btn-outline-luxury btn-sm" onClick={onClearSearch}>
							Clear Search
						</Button>
					</div>

					<Row className="g-4">
						{paginatedResults.map((room) => (
							<RoomCard key={room.id} room={room} searchDates={searchDates} />
						))}
					</Row>

					{totalResults > resultsPerPage && (
						<div className="d-flex justify-content-center mt-2">
							<RoomPaginator
								currentPage={currentPage}
								totalPages={totalPages}
								onPageChange={handlePageChange}
							/>
						</div>
					)}
				</div>
			)}
		</>
	)
}

export default RoomSearchResults
