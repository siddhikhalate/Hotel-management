import React, { createContext, useContext, useState } from "react"
import jwt_decode from "jwt-decode"

function clearStoredAuth() {
	localStorage.removeItem("userId")
	localStorage.removeItem("userRole")
	localStorage.removeItem("token")
}

function decodeValidUser(token) {
	if (!token || token === "null" || token === "undefined") {
		return null
	}
	try {
		const decoded = jwt_decode(token)
		if (decoded?.exp && decoded.exp * 1000 <= Date.now()) {
			clearStoredAuth()
			return null
		}
		const roles = Array.isArray(decoded?.roles)
			? decoded.roles
			: typeof decoded?.roles === "string"
				? decoded.roles.split(",").map((r) => r.trim())
				: []
		return { ...decoded, roles }
	} catch {
		clearStoredAuth()
		return null
	}
}

export const AuthContext = createContext({
	user: null,
	isAuthenticated: false,
	isAdmin: false,
	userEmail: "",
	handleLogin: () => {},
	handleLogout: () => {}
})

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(() => decodeValidUser(localStorage.getItem("token")))

	const handleLogin = (token) => {
		const decodedUser = decodeValidUser(token)
		if (!decodedUser) {
			setUser(null)
			return
		}
		localStorage.setItem("userId", decodedUser.sub || "")
		localStorage.setItem("userRole", decodedUser.roles.join(","))
		localStorage.setItem("token", token)
		setUser(decodedUser)
	}

	const handleLogout = () => {
		clearStoredAuth()
		setUser(null)
	}

	const isAuthenticated = Boolean(user && localStorage.getItem("token"))
	const isAdmin = isAuthenticated && Array.isArray(user?.roles) && user.roles.includes("ROLE_ADMIN")
	const userEmail = user?.sub || localStorage.getItem("userId") || ""

	return (
		<AuthContext.Provider
			value={{ user, isAuthenticated, isAdmin, userEmail, handleLogin, handleLogout }}>
			{children}
		</AuthContext.Provider>
	)
}

export const useAuth = () => {
	return useContext(AuthContext)
}
