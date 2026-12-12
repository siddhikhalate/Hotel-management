package com.lakeSideHotel.service;

import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.lakeSideHotel.exception.InvalidBookingRequestException;
import com.lakeSideHotel.exception.ResourceNotFoundException;
import com.lakeSideHotel.model.Room;
import com.lakeSideHotel.repository.RoomRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RoomService implements IRoomService {
    private final RoomRepository roomRepository;

    @Override
    @Transactional
    public Room addNewRoom(MultipartFile file, String roomType, BigDecimal roomPrice) throws SQLException, IOException {
        Room room = new Room();
        room.setRoomType(roomType);
        room.setRoomPrice(roomPrice);
        if (file != null && !file.isEmpty()) {
            room.setPhoto(file.getBytes());
        }
        return roomRepository.save(room);
    }

    @Override
    public List<String> getAllRoomTypes() {
        return roomRepository.findDistinctRoomTypes();
    }

    @Override
    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    @Override
    public byte[] getRoomPhotoByRoomId(Long roomId) throws SQLException {
        Room theRoom = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Sorry, Room not found!"));
        return theRoom.getPhoto();
    }

    @Override
    @Transactional
    public void deleteRoom(Long roomId) {
        Room theRoom = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));
        roomRepository.delete(theRoom);
    }

    @Override
    @Transactional
    public Room updateRoom(Long roomId, String roomType, BigDecimal roomPrice, byte[] photoBytes) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));
        if (roomType != null && !roomType.isBlank()) {
            room.setRoomType(roomType.trim());
        }
        if (roomPrice != null) {
            room.setRoomPrice(roomPrice);
        }
        if (photoBytes != null && photoBytes.length > 0) {
            room.setPhoto(photoBytes);
        }
        return roomRepository.save(room);
    }

    @Override
    public Optional<Room> getRoomById(Long roomId) {
        return roomRepository.findById(roomId);
    }

    @Override
    public List<Room> getAvailableRooms(LocalDate checkInDate, LocalDate checkOutDate, String roomType) {
        if (checkInDate == null || checkOutDate == null) {
            throw new InvalidBookingRequestException("Check-in and check-out dates are required");
        }
        if (checkInDate.isBefore(LocalDate.now())) {
            throw new InvalidBookingRequestException("Check-in date cannot be in the past");
        }
        if (!checkOutDate.isAfter(checkInDate)) {
            throw new InvalidBookingRequestException("Check-out date must be after check-in date");
        }
        String normalizedType = roomType == null ? "" : roomType.trim();
        return roomRepository.findAvailableRoomsByDatesAndType(checkInDate, checkOutDate, normalizedType);
    }
}
