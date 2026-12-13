package com.lakeSideHotel.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lakeSideHotel.exception.GlobalExceptionHandler;
import com.lakeSideHotel.exception.InvalidBookingRequestException;
import com.lakeSideHotel.request.BookingRequest;
import com.lakeSideHotel.response.AdminStatsResponse;
import com.lakeSideHotel.security.WebSecurityConfig;
import com.lakeSideHotel.security.jwt.JwtAccessDeniedHandler;
import com.lakeSideHotel.security.jwt.JwtAuthEntryPoint;
import com.lakeSideHotel.security.jwt.JwtUtils;
import com.lakeSideHotel.security.user.HotelUserDetailsService;
import com.lakeSideHotel.service.IBookingService;

@WebMvcTest(BookingController.class)
@Import({
        WebSecurityConfig.class,
        JwtAuthEntryPoint.class,
        JwtAccessDeniedHandler.class,
        GlobalExceptionHandler.class
})
class BookingControllerMockMvcTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private IBookingService bookingService;

    @MockBean
    private JwtUtils jwtUtils;

    @MockBean
    private HotelUserDetailsService userDetailsService;

    @Test
    void adminStats_unauthenticated_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/bookings/admin/stats"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @WithMockUser(username = "guest@test.com", roles = { "USER" })
    void adminStats_nonAdminUser_returnsForbidden() throws Exception {
        mockMvc.perform(get("/bookings/admin/stats"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@lakesidehotel.com", roles = { "ADMIN" })
    void adminStats_adminUser_returnsMetrics() throws Exception {
        AdminStatsResponse stats = AdminStatsResponse.builder()
                .totalRooms(10)
                .occupiedRoomsToday(3)
                .occupancyRatePercent(30.0)
                .totalBookings(5)
                .activeOrUpcomingBookings(4)
                .totalRevenue(new BigDecimal("42000"))
                .revenueByRoomType(List.of())
                .build();

        when(bookingService.getAdminDashboardStats()).thenReturn(stats);

        mockMvc.perform(get("/bookings/admin/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRooms").value(10))
                .andExpect(jsonPath("$.occupancyRatePercent").value(30.0))
                .andExpect(jsonPath("$.totalRevenue").value(42000));
    }

    @Test
    @WithMockUser(username = "guest@test.com", roles = { "USER" })
    void saveBooking_validPayload_returnsConfirmationCode() throws Exception {
        BookingRequest request = new BookingRequest(
                LocalDate.now().plusDays(10),
                LocalDate.now().plusDays(12),
                "Test Guest",
                "guest@test.com",
                2,
                0);

        when(bookingService.saveBooking(eq(1L), any(BookingRequest.class), eq("guest@test.com"), anyBoolean()))
                .thenReturn("1234567890");

        mockMvc.perform(post("/bookings/room/1/booking")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("1234567890")));
    }

    @Test
    @WithMockUser(username = "guest@test.com", roles = { "USER" })
    void saveBooking_overlappingDates_returns400Json() throws Exception {
        BookingRequest request = new BookingRequest(
                LocalDate.now().plusDays(10),
                LocalDate.now().plusDays(12),
                "Test Guest",
                "guest@test.com",
                2,
                0);

        when(bookingService.saveBooking(eq(1L), any(BookingRequest.class), eq("guest@test.com"), anyBoolean()))
                .thenThrow(new InvalidBookingRequestException("Sorry, this room is not available for the selected dates."));

        mockMvc.perform(post("/bookings/room/1/booking")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Sorry, this room is not available for the selected dates."));
    }
}
