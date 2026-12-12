import React, { useEffect, useState } from "react"
import { FALLBACK_PLACEHOLDER_IMAGE } from "../../data/roomImages"

/**
 * Renders a room or hotel image with:
 * - lazy loading & async decoding (unless eager=true for above-the-fold hero)
 * - shimmer skeleton while loading
 * - 3-tier fallback chain: onlineUrl -> localPath -> fallbackPath
 */
const RoomImage = ({
	onlineUrl = "",
	localPath = "",
	fallbackPath = FALLBACK_PLACEHOLDER_IMAGE,
	alt = "LakeSide Hotel",
	className = "",
	style = {},
	aspectRatio = null,
	eager = false
}) => {
	const candidates = Array.from(
		new Set([onlineUrl, localPath, fallbackPath].filter((src) => typeof src === "string" && src.trim() !== ""))
	)
	const candidatesKey = candidates.join("|")

	const [stageIndex, setStageIndex] = useState(0)
	const [isLoaded, setIsLoaded] = useState(false)

	useEffect(() => {
		setStageIndex(0)
		setIsLoaded(false)
	}, [candidatesKey])

	const currentSrc = candidates[stageIndex] || FALLBACK_PLACEHOLDER_IMAGE

	const handleError = () => {
		if (stageIndex < candidates.length - 1) {
			setStageIndex((prev) => prev + 1)
			setIsLoaded(false)
		} else {
			setIsLoaded(true)
		}
	}

	const wrapperStyle = {
		position: "relative",
		overflow: "hidden",
		backgroundColor: "#EFEAE2",
		...(aspectRatio ? { aspectRatio } : {}),
		...style
	}

	return (
		<div style={wrapperStyle}>
			{!isLoaded && (
				<div
					className="skeleton-shimmer"
					aria-hidden="true"
					style={{
						position: "absolute",
						inset: 0,
						borderRadius: 0
					}}
				/>
			)}
			<img
				src={currentSrc}
				alt={alt}
				loading={eager ? "eager" : "lazy"}
				decoding="async"
				onLoad={() => setIsLoaded(true)}
				onError={handleError}
				className={className}
				style={{
					width: "100%",
					height: "100%",
					objectFit: "cover",
					display: "block",
					opacity: isLoaded ? 1 : 0,
					transition: "opacity 0.35s ease, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)"
				}}
			/>
		</div>
	)
}

export default RoomImage
