import React, { useState } from "react"
import { NavLink, Link } from "react-router-dom"
import Logout from "../auth/Logout"
import { useAuth } from "../auth/AuthProvider"

const NavBar = () => {
	const [showAccount, setShowAccount] = useState(false)
	const { user } = useAuth()

	const token = localStorage.getItem("token")
	const storedRoles = localStorage.getItem("userRole") || ""
	const userEmail = user?.sub || localStorage.getItem("userId") || ""
	const isLoggedIn = Boolean(user || token)

	const roleList = Array.isArray(user?.roles)
		? user.roles
		: storedRoles.split(",").map((r) => r.trim())
	const isAdmin = isLoggedIn && roleList.includes("ROLE_ADMIN")

	const closeDropdown = () => setShowAccount(false)

	return (
		<nav className="navbar navbar-expand-lg sticky-top py-3 px-3 px-lg-5">
			<div className="container-fluid">
				<Link to="/" className="navbar-brand d-flex align-items-center gap-2">
					<span
						aria-hidden="true"
						style={{
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							width: "32px",
							height: "32px",
							borderRadius: "8px",
							backgroundColor: "var(--color-navy)",
							color: "var(--color-gold)",
							fontSize: "0.95rem",
							fontWeight: 700
						}}>
						LS
					</span>
					<span>LakeSide Hotel</span>
				</Link>

				<button
					className="navbar-toggler"
					type="button"
					data-bs-toggle="collapse"
					data-bs-target="#navbarScroll"
					aria-controls="navbarScroll"
					aria-expanded="false"
					aria-label="Toggle navigation">
					<span className="navbar-toggler-icon"></span>
				</button>

				<div className="collapse navbar-collapse" id="navbarScroll">
					<ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-lg-2">
						<li className="nav-item">
							<NavLink className="nav-link" end to="/">
								Home
							</NavLink>
						</li>
						<li className="nav-item">
							<NavLink className="nav-link" to="/browse-all-rooms">
								Rooms
							</NavLink>
						</li>
						<li className="nav-item">
							<NavLink className="nav-link" to="/find-booking">
								Find Booking
							</NavLink>
						</li>
						{isAdmin && (
							<li className="nav-item">
								<NavLink className="nav-link" to="/admin">
									Admin
								</NavLink>
							</li>
						)}
					</ul>

					<ul className="navbar-nav ms-auto align-items-lg-center gap-2">
						<li className="nav-item dropdown">
							<button
								type="button"
								className={`btn btn-outline-luxury btn-sm dropdown-toggle ${showAccount ? "show" : ""}`}
								aria-expanded={showAccount}
								onClick={() => setShowAccount((prev) => !prev)}>
								{isLoggedIn && userEmail ? userEmail.split("@")[0] : "Account"}
							</button>

							<ul
								className={`dropdown-menu dropdown-menu-end shadow-sm border ${showAccount ? "show" : ""}`}
								style={{ borderColor: "var(--color-border)" }}>
								{isLoggedIn ? (
									<Logout onAction={closeDropdown} />
								) : (
									<>
										<li>
											<Link className="dropdown-item" to="/login" onClick={closeDropdown}>
												Login
											</Link>
										</li>
										<li>
											<Link className="dropdown-item" to="/register" onClick={closeDropdown}>
												Register
											</Link>
										</li>
									</>
								)}
							</ul>
						</li>
						<li className="nav-item d-none d-lg-block">
							<Link to="/browse-all-rooms" className="btn btn-gold btn-sm px-3 py-2">
								Reserve Now
							</Link>
						</li>
					</ul>
				</div>
			</div>
		</nav>
	)
}

export default NavBar
