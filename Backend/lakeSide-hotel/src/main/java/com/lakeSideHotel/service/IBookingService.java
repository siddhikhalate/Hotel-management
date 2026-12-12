package com.lakeSideHotel.service;

import java.util.List;

import com.lakeSideHotel.model.BookedRoom;
import com.lakeSideHotel.request.BookingRequest;
import com.lakeSideHotel.response.AdminStatsResponse;
import com.lakeSideHotel.response.BookingResponse;
import com.lakeSideHotel.response.PageResponse;

public interface IBookingService {

    List<BookedRoom> getAllBookingsByRoomId(Long roomId);

    void cancelBooking(Long bookingId, String authenticatedEmail, boolean isAdmin);

    String saveBooking(Long roomId, BookingRequest bookingRequest, String authenticatedEmail, boolean isAdmin);

    BookedRoom findByBookingConfirmationCode(String confirmationCode, String authenticatedEmail, boolean isAdmin);

    BookingResponse getBookingResponseByConfirmationCode(String confirmationCode, String authenticatedEmail, boolean isAdmin);

    List<BookedRoom> getAllBookings();

    List<BookingResponse> getAllBookingResponses();

    PageResponse<BookingResponse> getAllBookingsPaged(int page, int size, String sortBy, String sortDir);

    AdminStatsResponse getAdminDashboardStats();

    List<BookedRoom> getBookingsByUserEmail(String email);

    List<BookingResponse> getBookingResponsesByUserEmail(String email);

    BookingResponse toBookingResponse(BookedRoom booking);
}
