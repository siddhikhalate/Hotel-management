import React, { useEffect, useState } from "react"
import { FaRedoAlt, FaServer } from "react-icons/fa"
import { pingBackendHealth, subscribeServerStatus } from "../utils/ApiFuntions"

const ServerWakeupBanner = () => {
	const [serverState, setServerState] = useState({ status: "idle", startedAt: null })
	const [elapsedSec, setElapsedSec] = useState(0)
	const [isRetrying, setIsRetrying] = useState(false)

	useEffect(() => {
		if (typeof subscribeServerStatus !== "function") return undefined
		return subscribeServerStatus((nextState) => {
			setServerState(nextState || { status: "idle", startedAt: null })
		})
	}, [])

	useEffect(() => {
		if (serverState.status !== "waking" || !serverState.startedAt) {
			setElapsedSec(0)
			return undefined
		}
		const updateElapsed = () => {
			setElapsedSec(Math.max(Math.floor((Date.now() - serverState.startedAt) / 1000), 1))
		}
		updateElapsed()
		const timer = setInterval(updateElapsed, 1000)
		return () => clearInterval(timer)
	}, [serverState.status, serverState.startedAt])

	if (serverState.status !== "waking" && serverState.status !== "unreachable") {
		return null
	}

	const handleRetry = async () => {
		setIsRetrying(true)
		try {
			await pingBackendHealth()
		} catch {
			// Banner state is updated by Axios interceptor
		} finally {
			setIsRetrying(false)
		}
	}

	const isUnreachable = serverState.status === "unreachable"

	return (
		<div
			role="status"
			aria-live="polite"
			className="py-2 px-3"
			style={{
				backgroundColor: isUnreachable ? "#FDF2F2" : "#FFF8EB",
				borderBottom: `1px solid ${isUnreachable ? "#F5C2C0" : "#E8D5AD"}`,
				color: "var(--color-navy)"
			}}>
			<div className="container d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 small">
				<div className="d-flex align-items-center gap-2">
					{isUnreachable ? (
						<FaServer style={{ color: "var(--color-error)" }} />
					) : (
						<span
							className="spinner-border spinner-border-sm flex-shrink-0"
							role="status"
							aria-hidden="true"
							style={{ color: "var(--color-gold-hover)" }}
						/>
					)}
					<span>
						{isUnreachable ? (
							<>
								<strong>Backend server is still waking up or unreachable.</strong> Free-tier hosting
								sleeps after 15 minutes of inactivity and may take 30–60 seconds on first load.
							</>
						) : (
							<>
								<strong>Waking up the free-tier backend server...</strong> First request after
								inactivity typically takes 30–60 seconds ({elapsedSec}s elapsed). Your content will
								appear automatically.
							</>
						)}
					</span>
				</div>

				{isUnreachable && (
					<button
						type="button"
						className="btn btn-sm btn-outline-navy d-inline-flex align-items-center gap-1 align-self-start align-self-md-auto"
						disabled={isRetrying}
						onClick={handleRetry}>
						<FaRedoAlt size={11} />
						{isRetrying ? "Checking..." : "Retry Connection"}
					</button>
				)}
			</div>
		</div>
	)
}

export default ServerWakeupBanner
