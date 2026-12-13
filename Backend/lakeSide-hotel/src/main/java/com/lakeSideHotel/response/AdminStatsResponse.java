package com.lakeSideHotel.response;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatsResponse {
    private long totalRooms;
    private long occupiedRoomsToday;
    private double occupancyRatePercent;
    private long totalBookings;
    private long activeOrUpcomingBookings;
    private BigDecimal totalRevenue;
    private List<RoomTypeStat> revenueByRoomType;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoomTypeStat {
        private String roomType;
        private long roomCount;
        private long bookingCount;
        private BigDecimal revenue;
    }
}
