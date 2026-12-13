import React from "react"
import { Link, Navigate, useLocation } from "react-router-dom"
import { useAuth } from "./AuthProvider"

const RequireAdmin = ({ children }) => {
	const { isAuthenticated, isAdmin } = useAuth()
	const location = useLocation()

	if (!isAuthenticated) {
		return <Navigate to="/login" state={{ path: location.pathname }} replace />
	}

	if (!isAdmin) {
		return (
			<section className="container py-5">
				<div className="luxury-card p-5 text-center mx-auto" style={{ maxWidth: "540px" }}>
					<span className="badge-luxury mb-2">Access Restricted</span>
					<h2 className="font-display mb-2">Admin Privileges Required</h2>
					<p className="mb-4">
						Your account does not have administrator permissions to view this page.
					</p>
					<Link to="/" className="btn btn-hotel">
						Return Home
					</Link>
				</div>
			</section>
		)
	}

	return children
}

export default RequireAdmin
