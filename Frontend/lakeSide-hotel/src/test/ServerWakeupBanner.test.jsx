import React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import ServerWakeupBanner from "../components/common/ServerWakeupBanner"
import * as ApiFuntions from "../components/utils/ApiFuntions"

vi.mock("../components/utils/ApiFuntions", () => ({
	subscribeServerStatus: vi.fn(),
	pingBackendHealth: vi.fn()
}))

describe("ServerWakeupBanner", () => {
	it("stays hidden when server status is idle or ready", () => {
		ApiFuntions.subscribeServerStatus.mockImplementation((cb) => {
			cb({ status: "ready", startedAt: null })
			return () => {}
		})

		const { container } = render(<ServerWakeupBanner />)
		expect(container).toBeEmptyDOMElement()
	})

	it("renders waking-up cold-start message when status is waking", () => {
		ApiFuntions.subscribeServerStatus.mockImplementation((cb) => {
			cb({ status: "waking", startedAt: Date.now() - 4000 })
			return () => {}
		})

		render(<ServerWakeupBanner />)
		expect(screen.getByText(/waking up the free-tier backend server/i)).toBeInTheDocument()
		expect(screen.getByText(/30–60 seconds/i)).toBeInTheDocument()
	})

	it("shows retry button when unreachable and calls pingBackendHealth on click", async () => {
		ApiFuntions.subscribeServerStatus.mockImplementation((cb) => {
			cb({ status: "unreachable", startedAt: null })
			return () => {}
		})
		ApiFuntions.pingBackendHealth.mockResolvedValue({ status: "UP" })

		const user = userEvent.setup()
		render(<ServerWakeupBanner />)

		const retryBtn = screen.getByRole("button", { name: /retry connection/i })
		await user.click(retryBtn)
		expect(ApiFuntions.pingBackendHealth).toHaveBeenCalledTimes(1)
	})
})
