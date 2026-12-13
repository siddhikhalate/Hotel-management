import React, { useState } from "react"
import {loginUser} from "../utils/ApiFuntions"
import {Link , useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "./AuthProvider"


const Login = () => {
	const [errorMessage, setErrorMessage] = useState("")
	const [login, setLogin] = useState({
		email: "",
		password: ""
	})

	const navigate = useNavigate()
	const auth = useAuth()
	const location = useLocation()
	const redirectUrl = location.state?.path || "/"
	const bookingState = location.state?.bookingState || undefined

	const handleInputChange = (e) => {
		setLogin({ ...login, [e.target.name]: e.target.value })
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		const success = await loginUser(login)
		if (success) {
			const token = success.token
			auth.handleLogin(token)
			navigate(redirectUrl, { replace: true, state: bookingState })
		} else {
			setErrorMessage("Invalid username or password. Please try again.")
		}
		setTimeout(() => {
			setErrorMessage("")
		}, 4000)
	}

	return (
		<section className="container py-5">
			<div className="row justify-content-center">
				<div className="col-12 col-md-8 col-lg-5">
					<div className="luxury-card p-4 p-md-5">
						{errorMessage && <p className="alert alert-danger">{errorMessage}</p>}
						<h2 className="font-display mb-4">Sign In</h2>
						<form onSubmit={handleSubmit}>
							<div className="mb-3">
								<label htmlFor="email" className="form-label small fw-semibold text-uppercase">
									Email
								</label>
								<input
									id="email"
									name="email"
									type="email"
									required
									className="form-control"
									value={login.email}
									onChange={handleInputChange}
								/>
							</div>

							<div className="mb-4">
								<label htmlFor="password" className="form-label small fw-semibold text-uppercase">
									Password
								</label>
								<input
									id="password"
									name="password"
									type="password"
									required
									className="form-control"
									value={login.password}
									onChange={handleInputChange}
								/>
							</div>

							<button type="submit" className="btn btn-hotel w-100 py-2 mb-3">
								Login
							</button>
							<div className="text-center small">
								Don&apos;t have an account yet? <Link to={"/register"}>Register</Link>
							</div>
						</form>
					</div>
				</div>
			</div>
		</section>
	)
}

export default Login