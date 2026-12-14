import React, { useCallback, useEffect, useState } from "react"
import dayjs from "../utils/dayjsConfig"
import { Col, Container, Form, Row } from "react-bootstrap"
import { FaFilter, FaRedoAlt, FaSearch } from "react-icons/fa"
import RoomCard from "./RoomCard"
import RoomPaginator from "../common/RoomPaginator"
import RoomCardSkeleton from "../common/RoomCardSkeleton"
import {
	extractErrorMessage,
	getPagedRooms,
	getRoomTypes
} from "../utils/ApiFuntions"

const PAGE_SIZE = 6

const INITIAL_FILTERS = {
	checkInDate: "",
	checkOutDate: "",
	roomType: "",
	minPrice: "",
	maxPrice: "",
	guests: "",
	sortOption: "id_asc"
}

const SORT_MAP = {
	id_asc: { sortBy: "id", sortDir: "asc" },
	price_asc: { sortBy: "roomPrice", sortDir: "asc" },
	price_desc: { sortBy: "roomPrice", sortDir: "desc" },
	guests_desc: { sortBy: "maxGuests", sortDir: "desc" }
}

const Room = () => {
	const [rooms, setRooms] = useState([])
	const [roomTypes, setRoomTypes] = useState([])
	const [filters, setFilters] = useState(INITIAL_FILTERS)
	const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS)
	const [currentPage, setCurrentPage] = useState(1)
	const [totalPages, setTotalPages] = useState(1)
	const [totalElements, setTotalElements] = useState(0)
	const [isLoading, setIsLoading] = useState(true)
	const [error, setError] = useState("")

	const todayStr = dayjs().format("YYYY-MM-DD")

	useEffect(() => {
		getRoomTypes()
			.then((types) => setRoomTypes(Array.isArray(types) ? types : []))
			.catch(() => setRoomTypes([]))
	}, [])

	const loadRooms = useCallback(async (pageOneBased, activeFilters) => {
		setIsLoading(true)
		setError("")

		const { checkInDate, checkOutDate, roomType, minPrice, maxPrice, guests, sortOption } =
			activeFilters
		const hasOneDate = Boolean(checkInDate) !== Boolean(checkOutDate)
		if (hasOneDate) {
			setError("Please select both check-in and check-out dates to filter by availability.")
			setIsLoading(false)
			return
		}
		if (
			checkInDate &&
			checkOutDate &&
			!dayjs(checkOutDate, "YYYY-MM-DD").isAfter(dayjs(checkInDate, "YYYY-MM-DD"))
		) {
			setError("Check-out date must be after check-in date.")
			setIsLoading(false)
			return
		}
		if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
			setError("Minimum price cannot exceed maximum price.")
			setIsLoading(false)
			return
		}

		const sortConfig = SORT_MAP[sortOption] || SORT_MAP.id_asc

		try {
			const data = await getPagedRooms({
				page: Math.max(pageOneBased - 1, 0),
				size: PAGE_SIZE,
				sortBy: sortConfig.sortBy,
				sortDir: sortConfig.sortDir,
				roomType: roomType || undefined,
				minPrice: minPrice || undefined,
				maxPrice: maxPrice || undefined,
				guests: guests || undefined,
				checkInDate: checkInDate || undefined,
				checkOutDate: checkOutDate || undefined
			})

			setRooms(Array.isArray(data?.content) ? data.content : [])
			setTotalPages(Math.max(data?.totalPages || 1, 1))
			setTotalElements(data?.totalElements ?? 0)
		} catch (err) {
			setError(extractErrorMessage(err, "Failed to load rooms."))
			setRooms([])
		} finally {
			setIsLoading(false)
		}
	}, [])

	useEffect(() => {
		loadRooms(currentPage, appliedFilters)
	}, [currentPage, appliedFilters, loadRooms])

	const handleFieldChange = (e) => {
		const { name, value } = e.target
		setFilters((prev) => ({ ...prev, [name]: value }))
	}

	const handleSortChange = (e) => {
		const nextSort = e.target.value
		const updated = { ...filters, sortOption: nextSort }
		setFilters(updated)
		setCurrentPage(1)
		setAppliedFilters(updated)
	}

	const handleApplyFilters = (e) => {
		e.preventDefault()
		setCurrentPage(1)
		setAppliedFilters({ ...filters })
	}

	const handleClearFilters = () => {
		setFilters(INITIAL_FILTERS)
		setCurrentPage(1)
		setAppliedFilters(INITIAL_FILTERS)
	}

	const handlePageChange = (pageNumber) => {
		setCurrentPage(pageNumber)
		window.scrollTo({ top: 0, behavior: "smooth" })
	}

	const activeSearchDates =
		appliedFilters.checkInDate && appliedFilters.checkOutDate
			? {
					checkInDate: appliedFilters.checkInDate,
					checkOutDate: appliedFilters.checkOutDate
			  }
			: null

	return (
		<Container className="py-2">
			<div className="luxury-card p-4 mb-4">
				<div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
					<div className="d-flex align-items-center gap-2">
						<FaFilter style={{ color: "var(--color-gold)" }} />
						<h2 className="font-display mb-0" style={{ fontSize: "1.35rem" }}>
							Filter &amp; Availability
						</h2>
					</div>
					<span className="small fw-semibold" style={{ color: "var(--color-text-body)" }}>
						{isLoading ? "Searching rooms..." : `${totalElements} ${totalElements === 1 ? "room" : "rooms"} found`}
					</span>
				</div>

				<Form onSubmit={handleApplyFilters}>
					<Row className="g-3 align-items-end">
						<Col xs={12} sm={6} lg={3}>
							<Form.Label className="small fw-semibold">Check-in Date</Form.Label>
							<Form.Control
								type="date"
								name="checkInDate"
								value={filters.checkInDate}
								min={todayStr}
								onChange={handleFieldChange}
							/>
						</Col>

						<Col xs={12} sm={6} lg={3}>
							<Form.Label className="small fw-semibold">Check-out Date</Form.Label>
							<Form.Control
								type="date"
								name="checkOutDate"
								value={filters.checkOutDate}
								min={filters.checkInDate || todayStr}
								onChange={handleFieldChange}
							/>
						</Col>

						<Col xs={12} sm={6} lg={3}>
							<Form.Label className="small fw-semibold">Room Type</Form.Label>
							<Form.Select
								name="roomType"
								value={filters.roomType}
								onChange={handleFieldChange}>
								<option value="">All Room Types</option>
								{roomTypes.map((type) => (
									<option key={type} value={type}>
										{type}
									</option>
								))}
							</Form.Select>
						</Col>

						<Col xs={12} sm={6} lg={3}>
							<Form.Label className="small fw-semibold">Guests (Min)</Form.Label>
							<Form.Select
								name="guests"
								value={filters.guests}
								onChange={handleFieldChange}>
								<option value="">Any Guests</option>
								<option value="1">1+ Guest</option>
								<option value="2">2+ Guests</option>
								<option value="3">3+ Guests</option>
								<option value="4">4+ Guests</option>
								<option value="5">5+ Guests</option>
							</Form.Select>
						</Col>

						<Col xs={6} sm={4} lg={2}>
							<Form.Label className="small fw-semibold">Min Price (&#8377;)</Form.Label>
							<Form.Control
								type="number"
								name="minPrice"
								min={0}
								step={500}
								placeholder="e.g. 2500"
								value={filters.minPrice}
								onChange={handleFieldChange}
							/>
						</Col>

						<Col xs={6} sm={4} lg={2}>
							<Form.Label className="small fw-semibold">Max Price (&#8377;)</Form.Label>
							<Form.Control
								type="number"
								name="maxPrice"
								min={0}
								step={500}
								placeholder="e.g. 12000"
								value={filters.maxPrice}
								onChange={handleFieldChange}
							/>
						</Col>

						<Col xs={12} sm={4} lg={3}>
							<Form.Label className="small fw-semibold">Sort By</Form.Label>
							<Form.Select
								name="sortOption"
								value={filters.sortOption}
								onChange={handleSortChange}>
								<option value="id_asc">Featured Collection</option>
								<option value="price_asc">Price: Low to High</option>
								<option value="price_desc">Price: High to Low</option>
								<option value="guests_desc">Capacity: High to Low</option>
							</Form.Select>
						</Col>

						<Col xs={12} lg={5} className="d-flex flex-wrap gap-2 justify-content-lg-end">
							<button
								type="submit"
								className="btn btn-navy d-inline-flex align-items-center gap-2 flex-fill flex-lg-grow-0">
								<FaSearch size={13} />
								Apply Filters
							</button>
							<button
								type="button"
								className="btn btn-outline-navy d-inline-flex align-items-center gap-2"
								onClick={handleClearFilters}>
								<FaRedoAlt size={13} />
								Reset
							</button>
						</Col>
					</Row>
				</Form>
			</div>

			{error && (
				<div className="alert alert-danger mb-4" role="alert">
					{error}
				</div>
			)}

			<Row>
				{isLoading ? (
					<RoomCardSkeleton count={PAGE_SIZE} />
				) : rooms.length > 0 ? (
					rooms.map((room) => (
						<RoomCard key={room.id} room={room} searchDates={activeSearchDates} />
					))
				) : (
					<Col xs={12}>
						<div className="luxury-card p-5 text-center">
							<h3 className="font-display mb-2">No rooms match these criteria</h3>
							<p className="mb-3" style={{ color: "var(--color-text-body)" }}>
								Try widening your price range, selecting a different date window, or resetting all filters.
							</p>
							<button type="button" className="btn btn-gold" onClick={handleClearFilters}>
								Show All Rooms
							</button>
						</div>
					</Col>
				)}
			</Row>

			{!isLoading && totalPages > 1 && (
				<div className="mt-4 d-flex justify-content-center">
					<RoomPaginator
						currentPage={currentPage}
						totalPages={totalPages}
						onPageChange={handlePageChange}
					/>
				</div>
			)}
		</Container>
	)
}

export default Room
