package com.lakeSideHotel.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.web.multipart.MultipartFile;

import com.lakeSideHotel.model.Room;
import com.lakeSideHotel.response.PageResponse;
import com.lakeSideHotel.response.RoomResponse;

public interface IRoomService {

    Room addNewRoom(
            MultipartFile file,
            String photoUrl,
            String roomType,
            BigDecimal roomPrice,
            String title,
            String description,
            Integer maxGuests,
            String amenities,
            List<String> photoUrls);

    List<String> getAllRoomTypes();

    List<Room> getAllRooms();

    List<RoomResponse> getAllRoomResponses();

    PageResponse<RoomResponse> getFilteredRooms(
            int page,
            int size,
            String sortBy,
            String sortDir,
            String roomType,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer minGuests,
            LocalDate checkInDate,
            LocalDate checkOutDate);

    void deleteRoom(Long roomId);

    Room updateRoom(
            Long roomId,
            String roomType,
            BigDecimal roomPrice,
            MultipartFile file,
            String photoUrl,
            String title,
            String description,
            Integer maxGuests,
            String amenities,
            List<String> photoUrls);

    Optional<Room> getRoomById(Long roomId);

    RoomResponse getRoomResponseById(Long roomId);

    List<Room> getAvailableRooms(LocalDate checkInDate, LocalDate checkOutDate, String roomType);

    List<RoomResponse> getAvailableRoomResponses(LocalDate checkInDate, LocalDate checkOutDate, String roomType);

    RoomResponse toRoomResponse(Room room);
}
