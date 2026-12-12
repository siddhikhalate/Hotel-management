package com.lakeSideHotel.controller;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.lakeSideHotel.model.Room;
import com.lakeSideHotel.response.PageResponse;
import com.lakeSideHotel.response.RoomResponse;
import com.lakeSideHotel.service.IRoomService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/rooms")
@Tag(name = "Rooms", description = "Room browsing, filtering, and admin inventory management")
public class RoomController {

    private final IRoomService roomService;

    @Operation(summary = "Create a new room (Admin only)")
    @PostMapping("/add/new-room")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<RoomResponse> addNewRoom(
            @RequestParam(value = "photo", required = false) MultipartFile photo,
            @RequestParam(value = "photoUrl", required = false) String photoUrl,
            @RequestParam("roomType") String roomType,
            @RequestParam("roomPrice") BigDecimal roomPrice,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "maxGuests", required = false) Integer maxGuests,
            @RequestParam(value = "amenities", required = false) String amenities,
            @RequestParam(value = "photoUrls", required = false) List<String> photoUrls) {
        Room savedRoom = roomService.addNewRoom(
                photo, photoUrl, roomType, roomPrice, title, description, maxGuests, amenities, photoUrls);
        return ResponseEntity.status(HttpStatus.CREATED).body(roomService.toRoomResponse(savedRoom));
    }

    @Operation(summary = "Get distinct room types")
    @GetMapping("/room/types")
    public List<String> getRoomTypes() {
        return roomService.getAllRoomTypes();
    }

    @Operation(summary = "Get all rooms")
    @GetMapping("/all-rooms")
    public ResponseEntity<List<RoomResponse>> getAllRooms() {
        return ResponseEntity.ok(roomService.getAllRoomResponses());
    }

    @Operation(summary = "Get paginated and filtered rooms")
    @GetMapping("/paged")
    public ResponseEntity<PageResponse<RoomResponse>> getPagedRooms(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam(required = false) String roomType,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer guests,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkInDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOutDate) {
        return ResponseEntity.ok(roomService.getFilteredRooms(
                page, size, sortBy, sortDir, roomType, minPrice, maxPrice, guests, checkInDate, checkOutDate));
    }

    @Operation(summary = "Delete a room (Admin only)")
    @DeleteMapping("/delete/room/{roomId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Void> deleteRoom(@PathVariable Long roomId) {
        roomService.deleteRoom(roomId);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Update a room (Admin only)")
    @PutMapping("/update/{roomId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<RoomResponse> updateRoom(
            @PathVariable Long roomId,
            @RequestParam(required = false) String roomType,
            @RequestParam(required = false) BigDecimal roomPrice,
            @RequestParam(required = false) MultipartFile photo,
            @RequestParam(required = false) String photoUrl,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) Integer maxGuests,
            @RequestParam(required = false) String amenities,
            @RequestParam(required = false) List<String> photoUrls) {
        Room updated = roomService.updateRoom(
                roomId, roomType, roomPrice, photo, photoUrl, title, description, maxGuests, amenities, photoUrls);
        return ResponseEntity.ok(roomService.toRoomResponse(updated));
    }

    @Operation(summary = "Get room details by ID")
    @GetMapping("/room/{roomId}")
    public ResponseEntity<RoomResponse> getRoomById(@PathVariable Long roomId) {
        return ResponseEntity.ok(roomService.getRoomResponseById(roomId));
    }

    @Operation(summary = "Find available rooms by date range and optional room type")
    @GetMapping("/available-rooms")
    public ResponseEntity<List<RoomResponse>> getAvailableRooms(
            @RequestParam("checkInDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkInDate,
            @RequestParam("checkOutDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOutDate,
            @RequestParam(value = "roomType", required = false, defaultValue = "") String roomType) {
        return ResponseEntity.ok(roomService.getAvailableRoomResponses(checkInDate, checkOutDate, roomType));
    }
}
