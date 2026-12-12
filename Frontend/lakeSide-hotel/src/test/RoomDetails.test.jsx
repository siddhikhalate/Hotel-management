import React from "react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import RoomDetails from "../components/room/RoomDetails"
import * as ApiFuntions from "../components/utils/ApiFuntions"

vi.mock("../components/utils/ApiFuntions", () => ({
	getRoomById: vi.fn()
}))

describe("RoomDetails", () => {
	it("loads room details, switches between 3 gallery thumbnails, and shows price estimate", async () => {
		ApiFuntions.getRoomById.mockResolvedValue({
			id: 7,
			title: "Royal Panoramic Suite",
			roomType: "Suite",
			roomPrice: 10500,
			maxGuests: 4,
			description: "Our flagship waterfront suite with separate living parlor.",
			amenities: ["Separate Living Room", "Panoramic Lake View", "Spa Bathtub"]
		})

		const user = userEvent.setup()

		render(
			<MemoryRouter initialEntries={["/rooms/7"]}>
				<Routes>
					<Route path="/rooms/:roomId" element={<RoomDetails />} />
				</Routes>
			</MemoryRouter>
		)

		expect(await screen.findByText("Royal Panoramic Suite")).toBeInTheDocument()
		expect(screen.getByText(/separate living parlor/i)).toBeInTheDocument()
		expect(screen.getByText(/GST \(estimate\)/i)).toBeInTheDocument()
		expect(screen.getAllByText("₹10,500").length).toBeGreaterThanOrEqual(2)
		expect(screen.getByText("₹12,390")).toBeInTheDocument()

		const thumbnails = screen.getAllByRole("button", { name: /view photo/i })
		expect(thumbnails).toHaveLength(3)

		await user.click(thumbnails[1])
		expect(screen.getByText("2 / 3")).toBeInTheDocument()
	})
})
