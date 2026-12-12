import React from "react"
import { Navigate, useLocation } from "react-router-dom"

const RequireAuth = ({ children }) => {
	const user = localStorage.getItem("userId")
	const token = localStorage.getItem("token")
	const location = useLocation()

	if (!user || user === "null" || user === "undefined" || !token || token === "null") {
		return (
			<Navigate
				to="/login"
				state={{ path: location.pathname, bookingState: location.state || null }}
				replace
			/>
		)
	}

	return children
}

export default RequireAuth
