import React from "react"
import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "./AuthProvider"

const RequireAuth = ({ children }) => {
	const { isAuthenticated } = useAuth()
	const location = useLocation()

	if (!isAuthenticated) {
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
