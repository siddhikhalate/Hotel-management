package com.lakeSideHotel.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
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
import com.lakeSideHotel.response.AdminStatsResponse;
import com.lakeSideHotel.response.BookingResponse;
import com.lakeSideHotel.response.PageResponse;
import com.lakeSideHotel.response.RoomResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BookingService implements IBookingService {

    private static final int MAX_GUESTS_PER_BOOKING = 12;
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("bookingId", "checkInDate", "checkOutDate", "guestEmail");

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
    public BookingResponse getBookingResponseByConfirmationCode(String confirmationCode, String authenticatedEmail, boolean isAdmin) {
        return toBookingResponse(findByBookingConfirmationCode(confirmationCode, authenticatedEmail, isAdmin));
    }

    @Override
    public List<BookedRoom> getBookingsByUserEmail(String email) {
        return bookingRepository.findByGuestEmailIgnoreCase(email.trim());
    }

    @Override
    public List<BookingResponse> getBookingResponsesByUserEmail(String email) {
        return getBookingsByUserEmail(email).stream()
                .map(this::toBookingResponse)
                .toList();
    }

    @Override
    public List<BookedRoom> getAllBookings() {
        return bookingRepository.findAll(Sort.by(Sort.Direction.DESC, "bookingId"));
    }

    @Override
    public List<BookingResponse> getAllBookingResponses() {
        return getAllBookings().stream()
                .map(this::toBookingResponse)
                .toList();
    }

    @Override
    public PageResponse<BookingResponse> getAllBookingsPaged(int page, int size, String sortBy, String sortDir) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "bookingId";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortBy));

        Page<BookedRoom> bookingPage = bookingRepository.findAll(pageable);
        return PageResponse.from(bookingPage.map(this::toBookingResponse));
    }

    @Override
    public AdminStatsResponse getAdminDashboardStats() {
        List<Room> allRooms = roomRepository.findAll();
        List<BookedRoom> allBookings = bookingRepository.findAll();
        LocalDate today = LocalDate.now();

        long totalRooms = allRooms.size();
        Set<Long> occupiedRoomIds = allBookings.stream()
                .filter(b -> b.getRoom() != null
                        && !b.getCheckInDate().isAfter(today)
                        && b.getCheckOutDate().isAfter(today))
                .map(b -> b.getRoom().getId())
                .collect(Collectors.toSet());

        long occupiedRoomsToday = occupiedRoomIds.size();
        double occupancyRatePercent = totalRooms > 0
                ? Math.round((occupiedRoomsToday * 1000.0) / totalRooms) / 10.0
                : 0.0;

        long activeOrUpcomingBookings = allBookings.stream()
                .filter(b -> !b.getCheckOutDate().isBefore(today))
                .count();

        Map<String, Long> roomCountByType = new LinkedHashMap<>();
        for (Room room : allRooms) {
            String type = room.getRoomType() != null ? room.getRoomType() : "Standard";
            roomCountByType.merge(type, 1L, Long::sum);
        }

        Map<String, Long> bookingCountByType = new LinkedHashMap<>();
        Map<String, BigDecimal> revenueByType = new LinkedHashMap<>();
        BigDecimal totalRevenue = BigDecimal.ZERO;

        for (BookedRoom booking : allBookings) {
            Room room = booking.getRoom();
            if (room == null || room.getRoomPrice() == null) {
                continue;
            }
            long nights = Math.max(ChronoUnit.DAYS.between(booking.getCheckInDate(), booking.getCheckOutDate()), 1L);
            BigDecimal bookingTotal = room.getRoomPrice().multiply(BigDecimal.valueOf(nights));
            totalRevenue = totalRevenue.add(bookingTotal);

            String type = room.getRoomType() != null ? room.getRoomType() : "Standard";
            bookingCountByType.merge(type, 1L, Long::sum);
            revenueByType.merge(type, bookingTotal, BigDecimal::add);
        }

        List<AdminStatsResponse.RoomTypeStat> breakdown = roomCountByType.entrySet().stream()
                .map(entry -> AdminStatsResponse.RoomTypeStat.builder()
                        .roomType(entry.getKey())
                        .roomCount(entry.getValue())
                        .bookingCount(bookingCountByType.getOrDefault(entry.getKey(), 0L))
                        .revenue(revenueByType.getOrDefault(entry.getKey(), BigDecimal.ZERO))
                        .build())
                .toList();

        return AdminStatsResponse.builder()
                .totalRooms(totalRooms)
                .occupiedRoomsToday(occupiedRoomsToday)
                .occupancyRatePercent(occupancyRatePercent)
                .totalBookings(allBookings.size())
                .activeOrUpcomingBookings(activeOrUpcomingBookings)
                .totalRevenue(totalRevenue)
                .revenueByRoomType(breakdown)
                .build();
    }

    @Override
    public BookingResponse toBookingResponse(BookedRoom booking) {
        Room theRoom = booking.getRoom();
        RoomResponse room = new RoomResponse(
                theRoom.getId(),
                theRoom.getRoomType(),
                theRoom.getRoomPrice());
        room.setTitle(theRoom.getTitle());
        room.setPhotoUrl(theRoom.getPhotoUrl());
        room.setPhoto(theRoom.getPhotoUrl());
        return new BookingResponse(
                booking.getBookingId(),
                booking.getCheckInDate(),
                booking.getCheckOutDate(),
                booking.getGuestFullName(),
                booking.getGuestEmail(),
                booking.getNumOfAdults(),
                booking.getNumOfChildren(),
                booking.getTotalNumOfGuest(),
                booking.getBookingConfirmationCode(),
                room);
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
