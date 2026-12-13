import React from "react"
import { MemoryRouter } from "react-router-dom"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import RoomCard from "../components/room/RoomCard"

describe("RoomCard", () => {
	const sampleRoom = {
		id: 5,
		title: "Emerald Lake Deluxe",
		roomType: "Deluxe",
		roomPrice: 6200,
		maxGuests: 3,
		amenities: ["Panoramic Lake View", "Soaking Tub", "High-Speed Wi-Fi", "Breakfast Included", "Pool Access"]
	}

	it("renders room details, INR price, amenities, and navigation links", () => {
		render(
			<MemoryRouter>
				<RoomCard room={sampleRoom} />
			</MemoryRouter>
		)

		expect(screen.getByText("Emerald Lake Deluxe")).toBeInTheDocument()
		expect(screen.getByText("Deluxe")).toBeInTheDocument()
		expect(screen.getByText("₹6,200")).toBeInTheDocument()
		expect(screen.getByText("Up to 3 Guests")).toBeInTheDocument()
		expect(screen.getByText("+1 more")).toBeInTheDocument()

		expect(screen.getByRole("link", { name: /view details/i })).toHaveAttribute("href", "/rooms/5")
		expect(screen.getByRole("link", { name: /book now/i })).toHaveAttribute("href", "/book-room/5")
	})
})
