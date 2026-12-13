import { describe, expect, it } from "vitest"
import {
	calculateGstEstimate,
	formatINR,
	getRoomImages
} from "../data/roomImages"

describe("roomImages helpers", () => {
	it("returns 3 distinct room-matched photos by exact title", () => {
		const classicSingle = getRoomImages({
			id: 3,
			title: "Classic Lakeside Single",
			roomType: "Single"
		})
		const gardenSingle = getRoomImages({
			id: 4,
			title: "Garden View Solo Studio",
			roomType: "Single"
		})

		expect(classicSingle).toHaveLength(3)
		expect(classicSingle[0].localPath).toBe("/images/rooms/single/classic-1.jpg")
		expect(classicSingle[1].localPath).toBe("/images/rooms/single/classic-2.jpg")
		expect(classicSingle[2].localPath).toBe("/images/rooms/single/classic-3.jpg")
		expect(classicSingle[0].localPath).not.toBe(gardenSingle[0].localPath)
	})

	it("falls back to roomImagesByType when a room has a custom title", () => {
		const suitePhotos = getRoomImages({
			id: 99,
			title: "Custom Presidential Waterfront",
			roomType: "Suite"
		})

		expect(suitePhotos).toHaveLength(3)
		expect(suitePhotos[0].localPath).toContain("/images/rooms/suite/")
	})

	it("ignores broken example.com and legacy room-X paths from backend", () => {
		const deluxeSuite = getRoomImages({
			id: 2,
			title: "Lakeview Deluxe Suite",
			roomType: "Deluxe Suite",
			photoUrl: "https://example.com/demo-deluxe-room.jpg"
		})

		expect(deluxeSuite[0].localPath).toBe("/images/rooms/deluxe/lakeview-1.jpg")
		expect(deluxeSuite[0].onlineUrl).not.toContain("example.com")
	})

	it("formats INR currency and calculates slabbed GST estimates", () => {
		expect(formatINR(4500)).toBe("₹4,500")

		const standardSlab = calculateGstEstimate(6200, 2)
		expect(standardSlab.subtotal).toBe(12400)
		expect(standardSlab.gstRatePercent).toBe(5)
		expect(standardSlab.gstAmount).toBe(620)
		expect(standardSlab.total).toBe(13020)

		const luxurySlab = calculateGstEstimate(10500, 2)
		expect(luxurySlab.subtotal).toBe(21000)
		expect(luxurySlab.gstRatePercent).toBe(18)
		expect(luxurySlab.gstAmount).toBe(3780)
		expect(luxurySlab.total).toBe(24780)
	})
})
