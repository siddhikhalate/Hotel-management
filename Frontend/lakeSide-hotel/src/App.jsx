import React from "react"
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"

import AddRoom from "./components/room/AddRoom"
import ExistingRooms from "./components/room/ExistingRooms"
import Home from "./components/home/Home"
import EditRoom from "./components/room/EditRoom"
import NavBar from "./components/layout/NavBar"
import Footer from "./components/layout/Footer"
import ServerWakeupBanner from "./components/common/ServerWakeupBanner"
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
import Logout from "./components/auth/Logout"
import MyBookings from "./components/bookings/MyBookings"
import { AuthProvider } from "./components/auth/AuthProvider"
import RequireAuth from "./components/auth/RequireAuth"
import RequireAdmin from "./components/auth/RequireAdmin"

function App() {
	return (
		<AuthProvider>
			<Router>
				<div className="d-flex flex-column min-vh-100">
					<NavBar />
					<ServerWakeupBanner />
					<main className="flex-grow-1">
						<Routes>
							<Route path="/" element={<Home />} />
							<Route
								path="/edit-room/:roomId"
								element={
									<RequireAdmin>
										<EditRoom />
									</RequireAdmin>
								}
							/>
							<Route
								path="/existing-rooms"
								element={
									<RequireAdmin>
										<ExistingRooms />
									</RequireAdmin>
								}
							/>
							<Route
								path="/add-room"
								element={
									<RequireAdmin>
										<AddRoom />
									</RequireAdmin>
								}
							/>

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

							<Route
								path="/admin"
								element={
									<RequireAdmin>
										<Admin />
									</RequireAdmin>
								}
							/>
							<Route
								path="/booking-success"
								element={
									<RequireAuth>
										<BookingSuccess />
									</RequireAuth>
								}
							/>
							<Route
								path="/existing-bookings"
								element={
									<RequireAdmin>
										<Bookings />
									</RequireAdmin>
								}
							/>
							<Route
								path="/find-booking"
								element={
									<RequireAuth>
										<FindBooking />
									</RequireAuth>
								}
							/>
							<Route
								path="/my-bookings"
								element={
									<RequireAuth>
										<MyBookings />
									</RequireAuth>
								}
							/>

							<Route path="/login" element={<Login />} />
							<Route path="/register" element={<Registration />} />

							<Route
								path="/profile"
								element={
									<RequireAuth>
										<Profile />
									</RequireAuth>
								}
							/>
							<Route path="/logout" element={<Logout />} />
						</Routes>
					</main>
					<Footer />
				</div>
			</Router>
		</AuthProvider>
	)
}

export default App
