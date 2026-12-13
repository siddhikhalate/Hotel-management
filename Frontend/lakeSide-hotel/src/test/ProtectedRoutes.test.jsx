import React from "react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import RequireAuth from "../components/auth/RequireAuth"
import RequireAdmin from "../components/auth/RequireAdmin"
import MyBookings from "../components/bookings/MyBookings"
import { AuthContext } from "../components/auth/AuthProvider"
import * as ApiFuntions from "../components/utils/ApiFuntions"

vi.mock("../components/utils/ApiFuntions", () => ({
	getBookingsByUserId: vi.fn(),
	cancelBooking: vi.fn(),
	extractErrorMessage: (err, fallback) => err?.message || fallback
}))

describe("Protected Routes and MyBookings", () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it("redirects unauthenticated users from RequireAuth to /login", () => {
		render(
			<AuthContext.Provider value={{ isAuthenticated: false, isAdmin: false }}>
				<MemoryRouter initialEntries={["/my-bookings"]}>
					<Routes>
						<Route
							path="/my-bookings"
							element={
								<RequireAuth>
									<div>Secret Bookings</div>
								</RequireAuth>
							}
						/>
						<Route path="/login" element={<div>Login Page</div>} />
					</Routes>
				</MemoryRouter>
			</AuthContext.Provider>
		)

		expect(screen.getByText("Login Page")).toBeInTheDocument()
		expect(screen.queryByText("Secret Bookings")).not.toBeInTheDocument()
	})

	it("blocks non-admin users in RequireAdmin and allows ROLE_ADMIN", () => {
		const { rerender } = render(
			<AuthContext.Provider value={{ isAuthenticated: true, isAdmin: false }}>
				<MemoryRouter>
					<RequireAdmin>
						<div>Admin Panel</div>
					</RequireAdmin>
				</MemoryRouter>
			</AuthContext.Provider>
		)

		expect(screen.getByText("Admin Privileges Required")).toBeInTheDocument()
		expect(screen.queryByText("Admin Panel")).not.toBeInTheDocument()

		rerender(
			<AuthContext.Provider value={{ isAuthenticated: true, isAdmin: true }}>
				<MemoryRouter>
					<RequireAdmin>
						<div>Admin Panel</div>
					</RequireAdmin>
				</MemoryRouter>
			</AuthContext.Provider>
		)

		expect(screen.getByText("Admin Panel")).toBeInTheDocument()
	})

	it("renders MyBookings and cancels a reservation on confirmation", async () => {
		ApiFuntions.getBookingsByUserId.mockResolvedValue([
			{
				id: 101,
				bookingConfirmationCode: "9876543210",
				checkInDate: "2028-04-10",
				checkOutDate: "2028-04-12",
				guestFullName: "Asha Rao",
				numOfAdults: 2,
				numOfChildren: 0,
				room: {
					id: 5,
					title: "Emerald Lake Deluxe",
					roomType: "Deluxe",
					roomPrice: 6200
				}
			}
		])
		ApiFuntions.cancelBooking.mockResolvedValue("")

		const user = userEvent.setup()

		render(
			<AuthContext.Provider
				value={{ isAuthenticated: true, isAdmin: false, userEmail: "asha@example.com" }}>
				<MemoryRouter>
					<MyBookings />
				</MemoryRouter>
			</AuthContext.Provider>
		)

		expect(await screen.findByText("Emerald Lake Deluxe")).toBeInTheDocument()
		expect(screen.getByText("9876543210")).toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: /cancel booking/i }))
		await user.click(screen.getByRole("button", { name: /yes, cancel/i }))

		expect(ApiFuntions.cancelBooking).toHaveBeenCalledWith(101)
		expect(await screen.findByText(/cancelled successfully/i)).toBeInTheDocument()
	})
})
