package com.lakeSideHotel.service;

import java.time.LocalDate;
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
import com.lakeSideHotel.repository.RoomRepository;
import com.lakeSideHotel.request.BookingRequest;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BookingService implements IBookingService {

    private static final int MAX_GUESTS_PER_BOOKING = 12;

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;

    @Override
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

        Room room = booking.getRoom();
        if (room != null) {
            room.getBookings().remove(booking);
            if (room.getBookings().isEmpty()) {
                room.setBooked(false);
            }
        }
        bookingRepository.delete(booking);
    }

    @Override
    @Transactional
    public String saveBooking(Long roomId, BookingRequest bookingRequest, String authenticatedEmail, boolean isAdmin) {
        validateBookingRequest(bookingRequest);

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

        // Acquire a row-level lock on the room to serialize concurrent booking attempts
        Room room = roomRepository.findByIdWithLock(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));

        boolean hasOverlapInDb = bookingRepository.existsOverlappingBooking(
                roomId,
                bookingRequest.getCheckInDate(),
                bookingRequest.getCheckOutDate());

        BookedRoom bookedRoom = new BookedRoom();
        bookedRoom.setCheckInDate(bookingRequest.getCheckInDate());
        bookedRoom.setCheckOutDate(bookingRequest.getCheckOutDate());
        bookedRoom.setGuestFullName(bookingRequest.getGuestFullName().trim());
        bookedRoom.setGuestEmail(effectiveEmail);
        bookedRoom.setNumOfAdults(bookingRequest.getNumOfAdults());
        bookedRoom.setNumOfChildren(bookingRequest.getNumOfChildren());

        if (hasOverlapInDb || !isRoomAvailable(bookedRoom, room.getBookings())) {
            throw new InvalidBookingRequestException("Sorry, this room is not available for the selected dates.");
        }

        room.addBooking(bookedRoom);
        bookingRepository.save(bookedRoom);
        return bookedRoom.getBookingConfirmationCode();
    }

    @Override
    public BookedRoom findByBookingConfirmationCode(String confirmationCode, String authenticatedEmail, boolean isAdmin) {
        BookedRoom booking = bookingRepository.findByBookingConfirmationCode(confirmationCode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("No booking found with booking code: " + confirmationCode));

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

    private void validateBookingRequest(BookingRequest bookingRequest) {
        LocalDate checkInDate = bookingRequest.getCheckInDate();
        LocalDate checkOutDate = bookingRequest.getCheckOutDate();
        if (checkInDate == null || checkOutDate == null) {
            throw new InvalidBookingRequestException("Check-in and check-out dates are required");
        }
        if (checkInDate.isBefore(LocalDate.now())) {
            throw new InvalidBookingRequestException("Check-in date cannot be in the past");
        }
        if (!checkOutDate.isAfter(checkInDate)) {
            throw new InvalidBookingRequestException("Check-out date must be after check-in date");
        }
        if (bookingRequest.getNumOfAdults() < 1) {
            throw new InvalidBookingRequestException("At least 1 adult is required");
        }
        if (bookingRequest.getNumOfChildren() < 0) {
            throw new InvalidBookingRequestException("Number of children cannot be negative");
        }
        int totalGuests = bookingRequest.getNumOfAdults() + bookingRequest.getNumOfChildren();
        if (totalGuests > MAX_GUESTS_PER_BOOKING) {
            throw new InvalidBookingRequestException(
                    "Total guests cannot exceed " + MAX_GUESTS_PER_BOOKING + " per booking");
        }
    }

    private boolean isRoomAvailable(BookedRoom bookingRequest, List<BookedRoom> existingBookings) {
        return existingBookings.stream()
                .noneMatch(existing ->
                        bookingRequest.getCheckInDate().isBefore(existing.getCheckOutDate())
                                && bookingRequest.getCheckOutDate().isAfter(existing.getCheckInDate()));
    }
}
