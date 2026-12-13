import axios from "axios"

export const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || "http://localhost:9192",
	timeout: 65000
})

let activeRequests = 0
let wakeupTimer = null
let serverStatusState = { status: "idle", startedAt: null }
const serverStatusListeners = new Set()

const emitServerStatus = (nextState) => {
	serverStatusState = nextState
	serverStatusListeners.forEach((listener) => listener(serverStatusState))
}

export const subscribeServerStatus = (listener) => {
	serverStatusListeners.add(listener)
	listener(serverStatusState)
	return () => {
		serverStatusListeners.delete(listener)
	}
}

const finishTrackedRequest = (isServerReachable) => {
	activeRequests = Math.max(activeRequests - 1, 0)
	if (activeRequests === 0 && wakeupTimer) {
		clearTimeout(wakeupTimer)
		wakeupTimer = null
	}
	if (isServerReachable) {
		if (serverStatusState.status !== "idle" && serverStatusState.status !== "ready") {
			emitServerStatus({ status: "ready", startedAt: null })
		}
	} else if (activeRequests === 0) {
		emitServerStatus({ status: "unreachable", startedAt: null })
	}
}

api.interceptors.request.use((config) => {
	activeRequests += 1
	if (!wakeupTimer && serverStatusState.status !== "waking") {
		const startedAt = Date.now()
		wakeupTimer = setTimeout(() => {
			if (activeRequests > 0) {
				emitServerStatus({ status: "waking", startedAt })
			}
		}, 2500)
	}
	return config
})

api.interceptors.response.use(
	(response) => {
		finishTrackedRequest(true)
		return response
	},
	(error) => {
		finishTrackedRequest(Boolean(error?.response))
		return Promise.reject(error)
	}
)

export async function pingBackendHealth() {
	try {
		const response = await api.get("/actuator/health")
		return response.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Backend server is still waking up"))
	}
}

export const resolveRoomImageSrc = (photo, fallbackSrc = "") => {
	if (!photo || typeof photo !== "string") {
		return fallbackSrc
	}
	const trimmed = photo.trim()
	if (
		trimmed.startsWith("http://") ||
		trimmed.startsWith("https://") ||
		trimmed.startsWith("blob:") ||
		trimmed.startsWith("data:") ||
		trimmed.startsWith("/")
	) {
		return trimmed
	}
	return `data:image/jpeg;base64,${trimmed}`
}

export const getHeader = () => {
	const token = localStorage.getItem("token")
	return {
		Authorization: `Bearer ${token}`,
		"Content-Type": "application/json"
	}
}

export const getAuthHeader = () => {
	const token = localStorage.getItem("token")
	return {
		Authorization: `Bearer ${token}`
	}
}

export const extractErrorMessage = (error, fallback = "Something went wrong") => {
	const data = error?.response?.data
	if (typeof data === "string" && data.trim()) {
		return data
	}
	if (data && typeof data === "object") {
		if (data.validationErrors && typeof data.validationErrors === "object") {
			const firstError = Object.values(data.validationErrors)[0]
			if (firstError) return firstError
		}
		if (data.message) {
			return data.message
		}
		if (data.error) {
			return data.error
		}
	}
	return error?.message || fallback
}

/* Adds a new room to the database (Admin only) */
export async function addRoom(photo, roomType, roomPrice) {
	const formData = new FormData()
	formData.append("photo", photo)
	formData.append("roomType", roomType)
	formData.append("roomPrice", roomPrice)

	const response = await api.post("/rooms/add/new-room", formData, {
		headers: getAuthHeader()
	})
	return response.status === 200 || response.status === 201
}

/* Gets all room types from the database */
export async function getRoomTypes() {
	try {
		const response = await api.get("/rooms/room/types")
		return response.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error fetching room types"))
	}
}

/* Gets all rooms from the database */
export async function getAllRooms() {
	try {
		const result = await api.get("/rooms/all-rooms")
		return result.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error fetching rooms"))
	}
}

/* Gets paginated & filtered rooms from the database */
export async function getPagedRooms(filters = {}) {
	try {
		const params = {}
		Object.entries(filters).forEach(([key, value]) => {
			if (value !== "" && value !== null && value !== undefined) {
				params[key] = value
			}
		})
		const result = await api.get("/rooms/paged", { params })
		return result.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error filtering rooms"))
	}
}

/* Gets admin revenue and occupancy stats (Admin only) */
export async function getAdminStats() {
	try {
		const result = await api.get("/bookings/admin/stats", {
			headers: getHeader()
		})
		return result.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error fetching admin statistics"))
	}
}

/* Deletes a room by id (Admin only) */
export async function deleteRoom(roomId) {
	try {
		const result = await api.delete(`/rooms/delete/room/${roomId}`, {
			headers: getHeader()
		})
		return result.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error deleting room"))
	}
}

/* Updates a room by id (Admin only) */
export async function updateRoom(roomId, roomData) {
	const formData = new FormData()
	formData.append("roomType", roomData.roomType)
	formData.append("roomPrice", roomData.roomPrice)
	if (roomData.photo instanceof File) {
		formData.append("photo", roomData.photo)
	}
	const response = await api.put(`/rooms/update/${roomId}`, formData, {
		headers: getAuthHeader()
	})
	return response
}

/* Gets a room by id */
export async function getRoomById(roomId) {
	try {
		const result = await api.get(`/rooms/room/${roomId}`)
		return result.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error fetching room"))
	}
}

/* Saves a new booking to the database (Authenticated) */
export async function bookRoom(roomId, booking) {
	try {
		const response = await api.post(`/bookings/room/${roomId}/booking`, booking, {
			headers: getHeader()
		})
		return response.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error booking room"))
	}
}

/* Gets all bookings from the database (Admin only) */
export async function getAllBookings() {
	try {
		const result = await api.get("/bookings/all-bookings", {
			headers: getHeader()
		})
		return result.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error fetching bookings"))
	}
}

/* Gets a booking by confirmation code (Authenticated & Owner/Admin) */
export async function getBookingByConfirmationCode(confirmationCode) {
	try {
		const result = await api.get(
			`/bookings/confirmation/${encodeURIComponent(confirmationCode.trim())}`,
			{ headers: getHeader() }
		)
		return result.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error finding booking"))
	}
}

/* Cancels a user booking (Authenticated & Owner/Admin) */
export async function cancelBooking(bookingId) {
	try {
		const result = await api.delete(`/bookings/booking/${bookingId}/delete`, {
			headers: getHeader()
		})
		return result.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error cancelling booking"))
	}
}

/* Gets available rooms for given dates and optional room type */
export async function getAvailableRooms(checkInDate, checkOutDate, roomType) {
	try {
		return await api.get("/rooms/available-rooms", {
			params: {
				checkInDate,
				checkOutDate,
				roomType: roomType || ""
			}
		})
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error searching available rooms"))
	}
}

/* Registers a new user */
export async function registerUser(registration) {
	try {
		const response = await api.post("/auth/register-user", registration)
		return response.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "User registration error"))
	}
}

/* Logs in a registered user */
export async function loginUser(login) {
	try {
		const response = await api.post("/auth/login", login)
		if (response.status >= 200 && response.status < 300) {
			return response.data
		}
		return null
	} catch (error) {
		console.error(extractErrorMessage(error, "Login failed"))
		return null
	}
}

/* Gets user profile by email */
export async function getUserProfile(email) {
	try {
		const response = await api.get(`/users/${encodeURIComponent(email)}`, {
			headers: getHeader()
		})
		return response.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error fetching user profile"))
	}
}

/* Deletes a user by email */
export async function deleteUser(email) {
	try {
		const response = await api.delete(`/users/delete/${encodeURIComponent(email)}`, {
			headers: getHeader()
		})
		return response.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error deleting user"))
	}
}

/* Gets a single user by email */
export async function getUser(email) {
	try {
		const response = await api.get(`/users/${encodeURIComponent(email)}`, {
			headers: getHeader()
		})
		return response.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Error fetching user"))
	}
}

/* Gets user bookings by email */
export async function getBookingsByUserId(email) {
	try {
		const response = await api.get(`/bookings/user/${encodeURIComponent(email)}/bookings`, {
			headers: getHeader()
		})
		return response.data
	} catch (error) {
		throw new Error(extractErrorMessage(error, "Failed to fetch bookings"))
	}
}
