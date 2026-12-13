package com.lakeSideHotel.controller;

import java.util.List;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.lakeSideHotel.request.BookingRequest;
import com.lakeSideHotel.response.AdminStatsResponse;
import com.lakeSideHotel.response.BookingResponse;
import com.lakeSideHotel.response.PageResponse;
import com.lakeSideHotel.service.IBookingService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RestController
@RequestMapping("/bookings")
@Tag(name = "Bookings", description = "Reservation creation, lookup, and cancellation")
public class BookingController {

    private final IBookingService bookingService;

    @Operation(summary = "Get all bookings (Admin only)")
    @GetMapping("/all-bookings")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<List<BookingResponse>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookingResponses());
    }

    @Operation(summary = "Get paginated bookings (Admin only)")
    @GetMapping("/paged")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<PageResponse<BookingResponse>> getPagedBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "bookingId") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        return ResponseEntity.ok(bookingService.getAllBookingsPaged(page, size, sortBy, sortDir));
    }

    @Operation(summary = "Get admin revenue and occupancy metrics (Admin only)")
    @GetMapping("/admin/stats")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<AdminStatsResponse> getAdminStats() {
        return ResponseEntity.ok(bookingService.getAdminDashboardStats());
    }

    @Operation(summary = "Create a booking for a room")
    @PostMapping("/room/{roomId}/booking")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> saveBooking(
            @PathVariable Long roomId,
            @Valid @RequestBody BookingRequest bookingRequest,
            Authentication authentication) {
        String confirmationCode = bookingService.saveBooking(
                roomId,
                bookingRequest,
                authentication.getName(),
                isAdmin(authentication));
        return ResponseEntity.ok(
                "Room booked successfully, Your booking confirmation code is :" + confirmationCode);
    }

    @Operation(summary = "Look up a booking by confirmation code")
    @GetMapping("/confirmation/{confirmationCode}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<BookingResponse> getBookingByConfirmationCode(
            @PathVariable String confirmationCode,
            Authentication authentication) {
        return ResponseEntity.ok(bookingService.getBookingResponseByConfirmationCode(
                confirmationCode,
                authentication.getName(),
                isAdmin(authentication)));
    }

    @Operation(summary = "Get bookings for a user email")
    @GetMapping("/user/{email}/bookings")
    @PreAuthorize("hasRole('ROLE_ADMIN') or #email.equalsIgnoreCase(authentication.name)")
    public ResponseEntity<List<BookingResponse>> getBookingsByUserEmail(
            @PathVariable @P("email") String email) {
        return ResponseEntity.ok(bookingService.getBookingResponsesByUserEmail(email));
    }

    @Operation(summary = "Cancel a booking")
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
}
