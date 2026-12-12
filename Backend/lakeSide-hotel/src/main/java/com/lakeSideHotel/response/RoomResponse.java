package com.lakeSideHotel.response;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class RoomResponse {
    private Long id;
    private String title;
    private String roomType;
    private BigDecimal roomPrice;
    private String description;
    private Integer maxGuests;
    private List<String> amenities = new ArrayList<>();
    private boolean isBooked;
    private String photoUrl;
    private String photo;
    private List<String> photoUrls = new ArrayList<>();
    private List<BookingResponse> bookings = new ArrayList<>();

    public RoomResponse(Long id, String roomType, BigDecimal roomPrice) {
        this.id = id;
        this.roomType = roomType;
        this.roomPrice = roomPrice;
    }

    public RoomResponse(
            Long id,
            String title,
            String roomType,
            BigDecimal roomPrice,
            String description,
            Integer maxGuests,
            List<String> amenities,
            boolean isBooked,
            String photoUrl,
            List<String> photoUrls,
            List<BookingResponse> bookings) {
        this.id = id;
        this.title = title;
        this.roomType = roomType;
        this.roomPrice = roomPrice;
        this.description = description;
        this.maxGuests = maxGuests;
        this.amenities = amenities != null ? amenities : new ArrayList<>();
        this.isBooked = isBooked;
        this.photoUrl = photoUrl;
        this.photo = photoUrl;
        this.photoUrls = photoUrls != null ? photoUrls : new ArrayList<>();
        this.bookings = bookings != null ? bookings : new ArrayList<>();
    }
}
