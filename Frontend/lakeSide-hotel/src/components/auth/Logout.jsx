import React, { useContext } from "react"
import { AuthContext } from "./AuthProvider"
import { Link, useNavigate } from "react-router-dom"

const Logout = ({ onAction }) => {
	const auth = useContext(AuthContext)
	const navigate = useNavigate()

	const handleLogout = () => {
		auth.handleLogout()
		if (onAction) onAction()
		navigate("/", { state: { message: "You have been logged out!" } })
	}

	return (
		<>
			<li>
				<Link className="dropdown-item" to="/profile" onClick={onAction}>
					Profile
				</Link>
			</li>
			<li>
				<Link className="dropdown-item" to="/profile#bookings" onClick={onAction}>
					My Bookings
				</Link>
			</li>
			<li>
				<hr className="dropdown-divider" />
			</li>
			<li>
				<button type="button" className="dropdown-item text-danger" onClick={handleLogout}>
					Logout
				</button>
			</li>
		</>
	)
}

export default Logout
