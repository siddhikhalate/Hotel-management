package com.lakeSideHotel.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import com.lakeSideHotel.exception.InvalidBookingRequestException;
import com.lakeSideHotel.model.BookedRoom;
import com.lakeSideHotel.model.Room;
import com.lakeSideHotel.repository.BookingRepository;
import com.lakeSideHotel.repository.RoomRepository;
import com.lakeSideHotel.request.BookingRequest;
import com.lakeSideHotel.response.AdminStatsResponse;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private RoomRepository roomRepository;

    @InjectMocks
    private BookingService bookingService;

    private Room deluxeRoom;

    @BeforeEach
    void setUp() {
        deluxeRoom = new Room();
        deluxeRoom.setId(1L);
        deluxeRoom.setTitle("Emerald Lake Deluxe");
        deluxeRoom.setRoomType("Deluxe");
        deluxeRoom.setRoomPrice(new BigDecimal("6200"));
        deluxeRoom.setMaxGuests(3);
        deluxeRoom.setBookings(new ArrayList<>());
    }

    @Test
    void saveBooking_validNonOverlappingRequest_returnsConfirmationCode() {
        LocalDate checkIn = LocalDate.now().plusDays(10);
        LocalDate checkOut = LocalDate.now().plusDays(13);
        BookingRequest request = new BookingRequest(checkIn, checkOut, "Asha Rao", "asha@example.com", 2, 0);

        when(roomRepository.findByIdWithLock(1L)).thenReturn(Optional.of(deluxeRoom));
        when(bookingRepository.existsOverlappingBooking(1L, checkIn, checkOut)).thenReturn(false);

        String code = bookingService.saveBooking(1L, request, "asha@example.com", false);

        assertThat(code).isNotBlank().hasSize(10);
        assertThat(deluxeRoom.isBooked()).isTrue();
        verify(bookingRepository).save(any(BookedRoom.class));
    }

    @Test
    void saveBooking_allowsSameDayTurnoverCheckInWhenExistingChecksOut() {
        LocalDate existingCheckIn = LocalDate.now().plusDays(5);
        LocalDate existingCheckOut = LocalDate.now().plusDays(8);
        BookedRoom existing = new BookedRoom();
        existing.setCheckInDate(existingCheckIn);
        existing.setCheckOutDate(existingCheckOut);
        deluxeRoom.getBookings().add(existing);

        BookingRequest request = new BookingRequest(
                existingCheckOut,
                existingCheckOut.plusDays(2),
                "Asha Rao",
                "asha@example.com",
                1,
                0);

        when(roomRepository.findByIdWithLock(1L)).thenReturn(Optional.of(deluxeRoom));
        when(bookingRepository.existsOverlappingBooking(1L, request.getCheckInDate(), request.getCheckOutDate()))
                .thenReturn(false);

        String code = bookingService.saveBooking(1L, request, "asha@example.com", false);

        assertThat(code).hasSize(10);
        verify(bookingRepository).save(any(BookedRoom.class));
    }

    @Test
    void saveBooking_rejectsOverlappingBooking() {
        LocalDate checkIn = LocalDate.now().plusDays(10);
        LocalDate checkOut = LocalDate.now().plusDays(14);
        BookingRequest request = new BookingRequest(checkIn, checkOut, "Asha Rao", "asha@example.com", 2, 0);

        when(roomRepository.findByIdWithLock(1L)).thenReturn(Optional.of(deluxeRoom));
        when(bookingRepository.existsOverlappingBooking(1L, checkIn, checkOut)).thenReturn(true);

        assertThatThrownBy(() -> bookingService.saveBooking(1L, request, "asha@example.com", false))
                .isInstanceOf(InvalidBookingRequestException.class)
                .hasMessageContaining("not available");
    }

    @Test
    void saveBooking_rejectsPastCheckInDate() {
        BookingRequest request = new BookingRequest(
                LocalDate.now().minusDays(1),
                LocalDate.now().plusDays(2),
                "Asha Rao",
                "asha@example.com",
                1,
                0);

        assertThatThrownBy(() -> bookingService.saveBooking(1L, request, "asha@example.com", false))
                .isInstanceOf(InvalidBookingRequestException.class)
                .hasMessageContaining("past");
    }

    @Test
    void saveBooking_rejectsBookingForAnotherEmailWhenNotAdmin() {
        BookingRequest request = new BookingRequest(
                LocalDate.now().plusDays(4),
                LocalDate.now().plusDays(6),
                "Other Person",
                "victim@example.com",
                1,
                0);

        assertThatThrownBy(() -> bookingService.saveBooking(1L, request, "attacker@example.com", false))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("own account");
    }

    @Test
    void cancelBooking_rejectsNonOwnerNonAdmin() {
        BookedRoom booking = new BookedRoom();
        booking.setBookingId(99L);
        booking.setGuestEmail("owner@example.com");

        when(bookingRepository.findById(99L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.cancelBooking(99L, "other@example.com", false))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void getAdminDashboardStats_calculatesOccupancyAndRevenue() {
        Room singleRoom = new Room();
        singleRoom.setId(2L);
        singleRoom.setRoomType("Single");
        singleRoom.setRoomPrice(new BigDecimal("2800"));

        BookedRoom activeStay = new BookedRoom();
        activeStay.setBookingId(1L);
        activeStay.setCheckInDate(LocalDate.now().minusDays(1));
        activeStay.setCheckOutDate(LocalDate.now().plusDays(2));
        activeStay.setRoom(deluxeRoom);

        BookedRoom upcomingStay = new BookedRoom();
        upcomingStay.setBookingId(2L);
        upcomingStay.setCheckInDate(LocalDate.now().plusDays(5));
        upcomingStay.setCheckOutDate(LocalDate.now().plusDays(7));
        upcomingStay.setRoom(singleRoom);

        when(roomRepository.findAll()).thenReturn(List.of(deluxeRoom, singleRoom));
        when(bookingRepository.findAll()).thenReturn(List.of(activeStay, upcomingStay));

        AdminStatsResponse stats = bookingService.getAdminDashboardStats();

        assertThat(stats.getTotalRooms()).isEqualTo(2);
        assertThat(stats.getOccupiedRoomsToday()).isEqualTo(1);
        assertThat(stats.getOccupancyRatePercent()).isEqualTo(50.0);
        assertThat(stats.getTotalBookings()).isEqualTo(2);
        assertThat(stats.getActiveOrUpcomingBookings()).isEqualTo(2);
        // 3 nights * 6200 + 2 nights * 2800 = 18600 + 5600 = 24200
        assertThat(stats.getTotalRevenue()).isEqualByComparingTo("24200");
    }
}
