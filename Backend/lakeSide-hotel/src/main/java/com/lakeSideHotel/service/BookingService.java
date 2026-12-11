package com.lakeSideHotel.service;

import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.lakeSideHotel.exception.InvalidBookingRequestException;
import com.lakeSideHotel.exception.ResourceNotFoundException;
import com.lakeSideHotel.model.BookedRoom;
import com.lakeSideHotel.model.Room;
import com.lakeSideHotel.repository.BookingRepository;
import com.lakeSideHotel.request.BookingRequest;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BookingService implements IBookingService {

    private final BookingRepository bookingRepository;
    private final IRoomService roomService;

    public List<BookedRoom> getAllBookingsByRoomId(Long roomId) {
        return bookingRepository.findByRoomId(roomId);
    }

    @Override
    @Transactional
    public void cancelBooking(Long bookingId, String authenticatedEmail, boolean isAdmin) {
        BookedRoom booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (!isAdmin && !booking.getGuestEmail().equalsIgnoreCase(authenticatedEmail)) {
            throw new AccessDeniedException("You are not authorized to cancel this booking");
        }

        bookingRepository.delete(booking);
    }

    @Override
    @Transactional
    public String saveBooking(Long roomId, BookingRequest bookingRequest, String authenticatedEmail, boolean isAdmin) {
        if (bookingRequest.getCheckOutDate().isBefore(bookingRequest.getCheckInDate())) {
            throw new InvalidBookingRequestException("Check-in date must come before check-out date");
        }

        String requestedEmail = bookingRequest.getGuestEmail();
        String effectiveEmail;
        if (!StringUtils.hasText(requestedEmail)) {
            effectiveEmail = authenticatedEmail.trim().toLowerCase();
        } else {
            effectiveEmail = requestedEmail.trim().toLowerCase();
            if (!isAdmin && !effectiveEmail.equalsIgnoreCase(authenticatedEmail)) {
                throw new AccessDeniedException("You can only create bookings for your own account");
            }
        }

        Room room = roomService.getRoomById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));

        BookedRoom bookedRoom = new BookedRoom();
        bookedRoom.setCheckInDate(bookingRequest.getCheckInDate());
        bookedRoom.setCheckOutDate(bookingRequest.getCheckOutDate());
        bookedRoom.setGuestFullName(bookingRequest.getGuestFullName().trim());
        bookedRoom.setGuestEmail(effectiveEmail);
        bookedRoom.setNumOfAdults(bookingRequest.getNumOfAdults());
        bookedRoom.setNumOfChildren(bookingRequest.getNumOfChildren());

        List<BookedRoom> existingBookings = room.getBookings();
        boolean roomIsAvailable = roomIsAvailable(bookedRoom, existingBookings);
        if (roomIsAvailable) {
            room.addBooking(bookedRoom);
            bookingRepository.save(bookedRoom);
        } else {
            throw new InvalidBookingRequestException("Sorry, This room is not available for the selected dates;");
        }
        return bookedRoom.getBookingConfirmationCode();
    }

    @Override
    public BookedRoom findByBookingConfirmationCode(String confirmationCode, String authenticatedEmail, boolean isAdmin) {
        BookedRoom booking = bookingRepository.findByBookingConfirmationCode(confirmationCode)
                .orElseThrow(() -> new ResourceNotFoundException("No booking found with booking code :" + confirmationCode));

        if (!isAdmin && !booking.getGuestEmail().equalsIgnoreCase(authenticatedEmail)) {
            throw new AccessDeniedException("You are not authorized to view this booking");
        }
        return booking;
    }

    @Override
    public List<BookedRoom> getBookingsByUserEmail(String email) {
        return bookingRepository.findByGuestEmailIgnoreCase(email.trim());
    }

    @Override
    public List<BookedRoom> getAllBookings() {
        return bookingRepository.findAll();
    }

    private boolean roomIsAvailable(BookedRoom bookingRequest, List<BookedRoom> existingBookings) {
        return existingBookings.stream()
                .noneMatch(existingBooking ->
                        bookingRequest.getCheckInDate().equals(existingBooking.getCheckInDate())
                                || bookingRequest.getCheckOutDate().isBefore(existingBooking.getCheckOutDate())
                                || (bookingRequest.getCheckInDate().isAfter(existingBooking.getCheckInDate())
                                && bookingRequest.getCheckInDate().isBefore(existingBooking.getCheckOutDate()))
                                || (bookingRequest.getCheckInDate().isBefore(existingBooking.getCheckInDate())
                                && bookingRequest.getCheckOutDate().equals(existingBooking.getCheckOutDate()))
                                || (bookingRequest.getCheckInDate().isBefore(existingBooking.getCheckInDate())
                                && bookingRequest.getCheckOutDate().isAfter(existingBooking.getCheckOutDate()))
                                || (bookingRequest.getCheckInDate().equals(existingBooking.getCheckOutDate())
                                && bookingRequest.getCheckOutDate().equals(existingBooking.getCheckInDate()))
                                || (bookingRequest.getCheckInDate().equals(existingBooking.getCheckOutDate())
                                && bookingRequest.getCheckOutDate().equals(bookingRequest.getCheckInDate()))
                );
    }
}
