package com.lakeSideHotel.controller;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.parameters.P;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lakeSideHotel.exception.InvalidBookingRequestException;
import com.lakeSideHotel.exception.ResourceNotFoundException;
import com.lakeSideHotel.model.BookedRoom;
import com.lakeSideHotel.model.Room;
import com.lakeSideHotel.request.BookingRequest;
import com.lakeSideHotel.response.BookingResponse;
import com.lakeSideHotel.response.RoomResponse;
import com.lakeSideHotel.service.IBookingService;
import com.lakeSideHotel.service.IRoomService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RestController
@RequestMapping("/bookings")
public class BookingController {

    private final IBookingService bookingService;
    private final IRoomService roomService;

    @GetMapping("/all-bookings")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<List<BookingResponse>> getAllBookings() {
        List<BookedRoom> bookings = bookingService.getAllBookings();
        List<BookingResponse> bookingResponses = new ArrayList<>();
        for (BookedRoom booking : bookings) {
            bookingResponses.add(getBookingResponse(booking));
        }
        return ResponseEntity.ok(bookingResponses);
    }

    @PostMapping("/room/{roomId}/booking")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> saveBooking(
            @PathVariable Long roomId,
            @Valid @RequestBody BookingRequest bookingRequest,
            Authentication authentication) {
        try {
            String confirmationCode = bookingService.saveBooking(
                    roomId,
                    bookingRequest,
                    authentication.getName(),
                    isAdmin(authentication));
            return ResponseEntity.ok(
                    "Room booked successfully, Your booking confirmation code is :" + confirmationCode);
        } catch (InvalidBookingRequestException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/confirmation/{confirmationCode}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getBookingByConfirmationCode(
            @PathVariable String confirmationCode,
            Authentication authentication) {
        try {
            BookedRoom booking = bookingService.findByBookingConfirmationCode(
                    confirmationCode,
                    authentication.getName(),
                    isAdmin(authentication));
            return ResponseEntity.ok(getBookingResponse(booking));
        } catch (ResourceNotFoundException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
        }
    }

    @GetMapping("/user/{email}/bookings")
    @PreAuthorize("hasRole('ROLE_ADMIN') or #email.equalsIgnoreCase(authentication.name)")
    public ResponseEntity<List<BookingResponse>> getBookingsByUserEmail(
            @PathVariable @P("email") String email) {
        List<BookedRoom> bookings = bookingService.getBookingsByUserEmail(email);
        List<BookingResponse> bookingResponses = new ArrayList<>();
        for (BookedRoom booking : bookings) {
            bookingResponses.add(getBookingResponse(booking));
        }
        return ResponseEntity.ok(bookingResponses);
    }

    @DeleteMapping("/booking/{bookingId}/delete")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> cancelBooking(
            @PathVariable Long bookingId,
            Authentication authentication) {
        bookingService.cancelBooking(bookingId, authentication.getName(), isAdmin(authentication));
        return ResponseEntity.noContent().build();
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(auth -> "ROLE_ADMIN".equals(auth.getAuthority()));
    }

    private BookingResponse getBookingResponse(BookedRoom booking) {
        Room theRoom = roomService.getRoomById(booking.getRoom().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));
        RoomResponse room = new RoomResponse(
                theRoom.getId(),
                theRoom.getRoomType(),
                theRoom.getRoomPrice());
        return new BookingResponse(
                booking.getBookingId(), booking.getCheckInDate(),
                booking.getCheckOutDate(), booking.getGuestFullName(),
                booking.getGuestEmail(), booking.getNumOfAdults(),
                booking.getNumOfChildren(), booking.getTotalNumOfGuest(),
                booking.getBookingConfirmationCode(), room);
    }
}
