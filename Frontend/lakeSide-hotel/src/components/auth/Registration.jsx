import React, { useState } from "react"
import {registerUser } from "../utils/ApiFuntions"
import { Link } from "react-router-dom"


const Registration = () => {
	const [registration, setRegistration] = useState({
		firstName: "",
		lastName: "",
		email: "",
		password: ""
	})

	const [errorMessage, setErrorMessage] = useState("")
	const [successMessage, setSuccessMessage] = useState("")

	const handleInputChange = (e) => {
		setRegistration({ ...registration, [e.target.name]: e.target.value })
	}

	const handleRegistration = async (e) => {
		e.preventDefault()
		try {
			const result = await registerUser(registration)
			setSuccessMessage(result)
			setErrorMessage("")
			setRegistration({ firstName: "", lastName: "", email: "", password: "" })
		} catch (error) {
			setSuccessMessage("")
			setErrorMessage(`Registration error : ${error.message}`)
		}
		setTimeout(() => {
			setErrorMessage("")
			setSuccessMessage("")
		}, 5000)
	}

	return (
		<section className="container py-5">
			<div className="row justify-content-center">
				<div className="col-12 col-md-8 col-lg-5">
					<div className="luxury-card p-4 p-md-5">
						{errorMessage && <p className="alert alert-danger">{errorMessage}</p>}
						{successMessage && <p className="alert alert-success">{successMessage}</p>}

						<h2 className="font-display mb-4">Create Account</h2>
						<form onSubmit={handleRegistration}>
							<div className="mb-3">
								<label htmlFor="firstName" className="form-label small fw-semibold text-uppercase">
									First Name
								</label>
								<input
									id="firstName"
									name="firstName"
									type="text"
									required
									className="form-control"
									value={registration.firstName}
									onChange={handleInputChange}
								/>
							</div>

							<div className="mb-3">
								<label htmlFor="lastName" className="form-label small fw-semibold text-uppercase">
									Last Name
								</label>
								<input
									id="lastName"
									name="lastName"
									type="text"
									required
									className="form-control"
									value={registration.lastName}
									onChange={handleInputChange}
								/>
							</div>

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
									value={registration.email}
									onChange={handleInputChange}
								/>
							</div>

							<div className="mb-4">
								<label htmlFor="password" className="form-label small fw-semibold text-uppercase">
									Password
								</label>
								<input
									type="password"
									required
									className="form-control"
									id="password"
									name="password"
									value={registration.password}
									onChange={handleInputChange}
								/>
							</div>
							<button type="submit" className="btn btn-hotel w-100 py-2 mb-3">
								Register
							</button>
							<div className="text-center small">
								Already have an account? <Link to={"/login"}>Login</Link>
							</div>
						</form>
					</div>
				</div>
			</div>
		</section>
	)
}

export default Registration