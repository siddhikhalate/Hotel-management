package com.lakeSideHotel.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.lakeSideHotel.model.Room;

import jakarta.persistence.LockModeType;

public interface RoomRepository extends JpaRepository<Room, Long> {

    boolean existsByTitleIgnoreCase(String title);

    @Query("SELECT DISTINCT r.roomType FROM Room r ORDER BY r.roomType")
    List<String> findDistinctRoomTypes();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Room r WHERE r.id = :roomId")
    Optional<Room> findByIdWithLock(@Param("roomId") Long roomId);

    @Query("""
            SELECT r FROM Room r
            WHERE (:roomType = '' OR LOWER(r.roomType) LIKE LOWER(CONCAT('%', :roomType, '%')))
              AND r.id NOT IN (
                  SELECT br.room.id FROM BookedRoom br
                  WHERE br.checkInDate < :checkOutDate AND br.checkOutDate > :checkInDate
              )
            ORDER BY r.id
            """)
    List<Room> findAvailableRoomsByDatesAndType(
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate,
            @Param("roomType") String roomType);

    @Query("""
            SELECT r FROM Room r
            WHERE (:roomType = '' OR LOWER(r.roomType) LIKE LOWER(CONCAT('%', :roomType, '%')))
              AND r.roomPrice >= :minPrice
              AND r.roomPrice <= :maxPrice
              AND r.maxGuests >= :minGuests
            """)
    Page<Room> findFilteredRooms(
            @Param("roomType") String roomType,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minGuests") Integer minGuests,
            Pageable pageable);

    @Query("""
            SELECT r FROM Room r
            WHERE (:roomType = '' OR LOWER(r.roomType) LIKE LOWER(CONCAT('%', :roomType, '%')))
              AND r.roomPrice >= :minPrice
              AND r.roomPrice <= :maxPrice
              AND r.maxGuests >= :minGuests
              AND r.id NOT IN (
                  SELECT br.room.id FROM BookedRoom br
                  WHERE br.checkInDate < :checkOutDate AND br.checkOutDate > :checkInDate
              )
            """)
    Page<Room> findAvailableFilteredRooms(
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate,
            @Param("roomType") String roomType,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minGuests") Integer minGuests,
            Pageable pageable);
}
