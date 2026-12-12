package com.lakeSideHotel.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import com.lakeSideHotel.exception.GlobalExceptionHandler;
import com.lakeSideHotel.response.PageResponse;
import com.lakeSideHotel.response.RoomResponse;
import com.lakeSideHotel.security.WebSecurityConfig;
import com.lakeSideHotel.security.jwt.JwtAccessDeniedHandler;
import com.lakeSideHotel.security.jwt.JwtAuthEntryPoint;
import com.lakeSideHotel.security.jwt.JwtUtils;
import com.lakeSideHotel.security.user.HotelUserDetailsService;
import com.lakeSideHotel.service.IRoomService;

@WebMvcTest(RoomController.class)
@Import({
        WebSecurityConfig.class,
        JwtAuthEntryPoint.class,
        JwtAccessDeniedHandler.class,
        GlobalExceptionHandler.class
})
class RoomControllerMockMvcTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IRoomService roomService;

    @MockBean
    private JwtUtils jwtUtils;

    @MockBean
    private HotelUserDetailsService userDetailsService;

    @Test
    void getPagedRooms_publicAccess_returnsPagedJson() throws Exception {
        RoomResponse room = new RoomResponse(1L, "Single", new BigDecimal("2800"));
        room.setTitle("Classic Lakeside Single");
        PageResponse<RoomResponse> page = new PageResponse<>(List.of(room), 0, 6, 1, 1, true);

        when(roomService.getFilteredRooms(anyInt(), anyInt(), any(), any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(page);

        mockMvc.perform(get("/rooms/paged").param("page", "0").param("size", "6"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Classic Lakeside Single"));
    }

    @Test
    @WithMockUser(username = "guest@test.com", roles = { "USER" })
    void deleteRoom_nonAdminUser_returnsForbidden() throws Exception {
        mockMvc.perform(delete("/rooms/delete/room/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@lakesidehotel.com", roles = { "ADMIN" })
    void deleteRoom_adminUser_returnsNoContent() throws Exception {
        doNothing().when(roomService).deleteRoom(1L);

        mockMvc.perform(delete("/rooms/delete/room/1"))
                .andExpect(status().isNoContent());
    }
}
