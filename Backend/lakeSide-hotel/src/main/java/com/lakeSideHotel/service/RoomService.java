package com.lakeSideHotel.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import com.lakeSideHotel.exception.InvalidBookingRequestException;
import com.lakeSideHotel.exception.ResourceNotFoundException;
import com.lakeSideHotel.model.BookedRoom;
import com.lakeSideHotel.model.Room;
import com.lakeSideHotel.repository.BookingRepository;
import com.lakeSideHotel.repository.RoomRepository;
import com.lakeSideHotel.response.BookingResponse;
import com.lakeSideHotel.response.PageResponse;
import com.lakeSideHotel.response.RoomResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RoomService implements IRoomService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("id", "roomPrice", "roomType", "maxGuests");
    private static final BigDecimal MAX_FILTER_PRICE = new BigDecimal("999999999");

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final ImageStorageService imageStorageService;

    @Override
    @Transactional
    public Room addNewRoom(
            MultipartFile file,
            String photoUrl,
            String roomType,
            BigDecimal roomPrice,
            String title,
            String description,
            Integer maxGuests,
            String amenities,
            List<String> photoUrls) {
        if (!StringUtils.hasText(roomType)) {
            throw new InvalidBookingRequestException("Room type is required");
        }
        if (roomPrice == null || roomPrice.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidBookingRequestException("Room price must be greater than zero");
        }

        String resolvedPrimaryUrl = resolveImageUrl(file, photoUrl);
        List<String> galleryUrls = mergeGalleryUrls(resolvedPrimaryUrl, photoUrls);
        if (resolvedPrimaryUrl == null && !galleryUrls.isEmpty()) {
            resolvedPrimaryUrl = galleryUrls.get(0);
        }

        Room room = new Room();
        room.setRoomType(roomType.trim());
        room.setRoomPrice(roomPrice);
        room.setTitle(StringUtils.hasText(title) ? title.trim() : roomType.trim());
        room.setDescription(StringUtils.hasText(description) ? description.trim() : null);
        room.setMaxGuests(maxGuests != null && maxGuests > 0 ? maxGuests : 2);
        room.setAmenities(StringUtils.hasText(amenities) ? amenities.trim() : null);
        room.setPhotoUrl(resolvedPrimaryUrl);
        room.setPhotoUrls(galleryUrls);

        return roomRepository.save(room);
    }

    @Override
    public List<String> getAllRoomTypes() {
        return roomRepository.findDistinctRoomTypes();
    }

    @Override
    public List<Room> getAllRooms() {
        return roomRepository.findAll(Sort.by(Sort.Direction.ASC, "id"));
    }

    @Override
    public List<RoomResponse> getAllRoomResponses() {
        return getAllRooms().stream()
                .map(this::toRoomResponse)
                .toList();
    }

    @Override
    public PageResponse<RoomResponse> getFilteredRooms(
            int page,
            int size,
            String sortBy,
            String sortDir,
            String roomType,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer minGuests,
            LocalDate checkInDate,
            LocalDate checkOutDate) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "id";
        Sort.Direction direction = "desc".equalsIgnoreCase(sortDir) ? Sort.Direction.DESC : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortBy));

        String normalizedType = roomType == null ? "" : roomType.trim();
        BigDecimal effectiveMinPrice = minPrice != null && minPrice.compareTo(BigDecimal.ZERO) >= 0
                ? minPrice
                : BigDecimal.ZERO;
        BigDecimal effectiveMaxPrice = maxPrice != null && maxPrice.compareTo(BigDecimal.ZERO) > 0
                ? maxPrice
                : MAX_FILTER_PRICE;
        if (effectiveMaxPrice.compareTo(effectiveMinPrice) < 0) {
            throw new InvalidBookingRequestException("Maximum price must be greater than or equal to minimum price");
        }
        Integer effectiveMinGuests = minGuests != null && minGuests > 0 ? minGuests : 1;

        Page<Room> roomPage;
        if (checkInDate != null || checkOutDate != null) {
            validateSearchDates(checkInDate, checkOutDate);
            roomPage = roomRepository.findAvailableFilteredRooms(
                    checkInDate,
                    checkOutDate,
                    normalizedType,
                    effectiveMinPrice,
                    effectiveMaxPrice,
                    effectiveMinGuests,
                    pageable);
        } else {
            roomPage = roomRepository.findFilteredRooms(
                    normalizedType,
                    effectiveMinPrice,
                    effectiveMaxPrice,
                    effectiveMinGuests,
                    pageable);
        }

        return PageResponse.from(roomPage.map(this::toRoomResponse));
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
    public Room updateRoom(
            Long roomId,
            String roomType,
            BigDecimal roomPrice,
            MultipartFile file,
            String photoUrl,
            String title,
            String description,
            Integer maxGuests,
            String amenities,
            List<String> photoUrls) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));

        if (StringUtils.hasText(roomType)) {
            room.setRoomType(roomType.trim());
        }
        if (roomPrice != null) {
            if (roomPrice.compareTo(BigDecimal.ZERO) <= 0) {
                throw new InvalidBookingRequestException("Room price must be greater than zero");
            }
            room.setRoomPrice(roomPrice);
        }
        if (StringUtils.hasText(title)) {
            room.setTitle(title.trim());
        }
        if (description != null) {
            room.setDescription(description.trim());
        }
        if (maxGuests != null && maxGuests > 0) {
            room.setMaxGuests(maxGuests);
        }
        if (amenities != null) {
            room.setAmenities(amenities.trim());
        }

        String updatedPrimaryUrl = resolveImageUrl(file, photoUrl);
        if (updatedPrimaryUrl != null) {
            room.setPhotoUrl(updatedPrimaryUrl);
            List<String> merged = mergeGalleryUrls(updatedPrimaryUrl,
                    photoUrls != null ? photoUrls : room.getPhotoUrls());
            room.setPhotoUrls(merged);
        } else if (photoUrls != null && !photoUrls.isEmpty()) {
            List<String> sanitized = sanitizeUrls(photoUrls);
            room.setPhotoUrls(sanitized);
            if (!sanitized.isEmpty()) {
                room.setPhotoUrl(sanitized.get(0));
            }
        }

        return roomRepository.save(room);
    }

    @Override
    public Optional<Room> getRoomById(Long roomId) {
        return roomRepository.findById(roomId);
    }

    @Override
    public RoomResponse getRoomResponseById(Long roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));
        return toRoomResponse(room);
    }

    @Override
    public List<Room> getAvailableRooms(LocalDate checkInDate, LocalDate checkOutDate, String roomType) {
        validateSearchDates(checkInDate, checkOutDate);
        String normalizedType = roomType == null ? "" : roomType.trim();
        return roomRepository.findAvailableRoomsByDatesAndType(checkInDate, checkOutDate, normalizedType);
    }

    @Override
    public List<RoomResponse> getAvailableRoomResponses(LocalDate checkInDate, LocalDate checkOutDate, String roomType) {
        return getAvailableRooms(checkInDate, checkOutDate, roomType).stream()
                .map(this::toRoomResponse)
                .toList();
    }

    @Override
    public RoomResponse toRoomResponse(Room room) {
        List<BookedRoom> bookings = bookingRepository.findByRoomId(room.getId());
        List<BookingResponse> bookingInfo = bookings.stream()
                .map(booking -> new BookingResponse(
                        booking.getBookingId(),
                        booking.getCheckInDate(),
                        booking.getCheckOutDate(),
                        booking.getBookingConfirmationCode()))
                .toList();

        List<String> amenitiesList = StringUtils.hasText(room.getAmenities())
                ? Arrays.stream(room.getAmenities().split(","))
                        .map(String::trim)
                        .filter(StringUtils::hasText)
                        .toList()
                : List.of();

        List<String> gallery = room.getPhotoUrls() != null ? new ArrayList<>(room.getPhotoUrls()) : new ArrayList<>();
        if (StringUtils.hasText(room.getPhotoUrl()) && gallery.isEmpty()) {
            gallery.add(room.getPhotoUrl());
        }

        String primaryPhoto = StringUtils.hasText(room.getPhotoUrl())
                ? room.getPhotoUrl()
                : (!gallery.isEmpty() ? gallery.get(0) : null);

        return new RoomResponse(
                room.getId(),
                StringUtils.hasText(room.getTitle()) ? room.getTitle() : room.getRoomType(),
                room.getRoomType(),
                room.getRoomPrice(),
                room.getDescription(),
                room.getMaxGuests(),
                amenitiesList,
                room.isBooked(),
                primaryPhoto,
                gallery,
                bookingInfo);
    }

    private void validateSearchDates(LocalDate checkInDate, LocalDate checkOutDate) {
        if (checkInDate == null || checkOutDate == null) {
            throw new InvalidBookingRequestException("Both check-in and check-out dates are required");
        }
        if (checkInDate.isBefore(LocalDate.now())) {
            throw new InvalidBookingRequestException("Check-in date cannot be in the past");
        }
        if (!checkOutDate.isAfter(checkInDate)) {
            throw new InvalidBookingRequestException("Check-out date must be after check-in date");
        }
    }

    private String resolveImageUrl(MultipartFile file, String photoUrl) {
        if (file != null && !file.isEmpty()) {
            return imageStorageService.uploadImage(file);
        }
        if (StringUtils.hasText(photoUrl)) {
            String trimmed = photoUrl.trim();
            validateHttpUrl(trimmed);
            return trimmed;
        }
        return null;
    }

    private List<String> mergeGalleryUrls(String primaryUrl, List<String> extraUrls) {
        List<String> result = new ArrayList<>();
        if (StringUtils.hasText(primaryUrl)) {
            result.add(primaryUrl);
        }
        if (extraUrls != null) {
            for (String url : sanitizeUrls(extraUrls)) {
                if (!result.contains(url)) {
                    result.add(url);
                }
            }
        }
        return result;
    }

    private List<String> sanitizeUrls(List<String> urls) {
        List<String> cleaned = new ArrayList<>();
        for (String url : urls) {
            if (StringUtils.hasText(url)) {
                String trimmed = url.trim();
                validateHttpUrl(trimmed);
                if (!cleaned.contains(trimmed)) {
                    cleaned.add(trimmed);
                }
            }
        }
        return cleaned;
    }

    private void validateHttpUrl(String url) {
        if (!url.startsWith("https://") && !url.startsWith("http://")) {
            throw new InvalidBookingRequestException("Image URL must start with http:// or https://");
        }
    }
}
