package com.lakeSideHotel.service;

import java.util.List;

import com.lakeSideHotel.model.BookedRoom;
import com.lakeSideHotel.request.BookingRequest;

public interface IBookingService {

    void cancelBooking(Long bookingId, String authenticatedEmail, boolean isAdmin);

    String saveBooking(Long roomId, BookingRequest bookingRequest, String authenticatedEmail, boolean isAdmin);

    BookedRoom findByBookingConfirmationCode(String confirmationCode, String authenticatedEmail, boolean isAdmin);

    List<BookedRoom> getAllBookings();

    List<BookedRoom> getBookingsByUserEmail(String email);
}
