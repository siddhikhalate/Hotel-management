package com.lakeSideHotel.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import com.lakeSideHotel.exception.InvalidBookingRequestException;
import com.lakeSideHotel.model.Room;
import com.lakeSideHotel.repository.BookingRepository;
import com.lakeSideHotel.repository.RoomRepository;
import com.lakeSideHotel.response.PageResponse;
import com.lakeSideHotel.response.RoomResponse;

@ExtendWith(MockitoExtension.class)
class RoomServiceTest {

    @Mock
    private RoomRepository roomRepository;

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private ImageStorageService imageStorageService;

    @InjectMocks
    private RoomService roomService;

    @Test
    void getFilteredRooms_returnsPagedRoomResponses() {
        Room room = new Room();
        room.setId(5L);
        room.setTitle("Emerald Lake Deluxe");
        room.setRoomType("Deluxe");
        room.setRoomPrice(new BigDecimal("6200"));
        room.setMaxGuests(3);
        room.setAmenities("Lake View, High-Speed Wi-Fi");
        room.setPhotoUrl("/images/rooms/deluxe/emerald-1.jpg");
        room.setPhotoUrls(List.of("/images/rooms/deluxe/emerald-1.jpg", "/images/rooms/deluxe/emerald-2.jpg"));

        Page<Room> page = new PageImpl<>(List.of(room));
        when(roomRepository.findFilteredRooms(eq("Deluxe"), eq(BigDecimal.ZERO), eq(new BigDecimal("10000")), eq(2), any(Pageable.class)))
                .thenReturn(page);
        when(bookingRepository.findByRoomId(5L)).thenReturn(List.of());

        PageResponse<RoomResponse> result = roomService.getFilteredRooms(
                0, 6, "roomPrice", "asc", "Deluxe", null, new BigDecimal("10000"), 2, null, null);

        assertThat(result.getContent()).hasSize(1);
        RoomResponse dto = result.getContent().get(0);
        assertThat(dto.getTitle()).isEqualTo("Emerald Lake Deluxe");
        assertThat(dto.getAmenities()).containsExactly("Lake View", "High-Speed Wi-Fi");
        assertThat(dto.getPhotoUrls()).hasSize(2);
    }

    @Test
    void getFilteredRooms_rejectsMaxPriceBelowMinPrice() {
        assertThatThrownBy(() -> roomService.getFilteredRooms(
                0, 6, "id", "asc", null, new BigDecimal("8000"), new BigDecimal("3000"), 1, null, null))
                .isInstanceOf(InvalidBookingRequestException.class)
                .hasMessageContaining("Maximum price");
    }

    @Test
    void getFilteredRooms_rejectsIncompleteDateRange() {
        assertThatThrownBy(() -> roomService.getFilteredRooms(
                0, 6, "id", "asc", null, null, null, 1, LocalDate.now().plusDays(2), null))
                .isInstanceOf(InvalidBookingRequestException.class)
                .hasMessageContaining("Both check-in and check-out dates are required");
    }
}
