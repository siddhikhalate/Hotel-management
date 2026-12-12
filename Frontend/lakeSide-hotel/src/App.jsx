import React from "react"
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"

import AddRoom from "./components/room/AddRoom"
import ExistingRooms from "./components/room/ExistingRooms"
import Home from "./components/home/Home"
import EditRoom from "./components/room/EditRoom"
import NavBar from "./components/layout/NavBar"
import Footer from "./components/layout/Footer"
import RoomListing from "./components/room/RoomListing"
import RoomDetails from "./components/room/RoomDetails"
import Checkout from "./components/bookings/Checkout"
import Admin from "./components/admin/Admin"
import BookingSuccess from "./components/bookings/BookingSuccess"
import Bookings from "./components/bookings/Bookings"
import FindBooking from "./components/bookings/FindBooking"
import Login from "./components/auth/Login"
import Registration from "./components/auth/Registration"
import Profile from "./components/auth/Profile"
import { AuthProvider } from "./components/auth/AuthProvider"
import RequireAuth from "./components/auth/RequireAuth"

function App() {
	return (
		<AuthProvider>
			<Router>
				<div className="d-flex flex-column min-vh-100">
					<NavBar />
					<main className="flex-grow-1">
						<Routes>
							<Route path="/" element={<Home />} />
							<Route path="/edit-room/:roomId" element={<EditRoom />} />
							<Route path="/existing-rooms" element={<ExistingRooms />} />
							<Route path="/add-room" element={<AddRoom />} />

							<Route
								path="/book-room/:roomId"
								element={
									<RequireAuth>
										<Checkout />
									</RequireAuth>
								}
							/>
							<Route path="/browse-all-rooms" element={<RoomListing />} />
							<Route path="/rooms/:roomId" element={<RoomDetails />} />

							<Route path="/admin" element={<Admin />} />
							<Route path="/booking-success" element={<BookingSuccess />} />
							<Route path="/existing-bookings" element={<Bookings />} />
							<Route path="/find-booking" element={<FindBooking />} />

							<Route path="/login" element={<Login />} />
							<Route path="/register" element={<Registration />} />

							<Route path="/profile" element={<Profile />} />
							<Route path="/logout" element={<FindBooking />} />
						</Routes>
					</main>
					<Footer />
				</div>
			</Router>
		</AuthProvider>
	)
}

export default App
