package com.lakeSideHotel.controller;

import static org.mockito.Mockito.doNothing;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import com.lakeSideHotel.exception.GlobalExceptionHandler;
import com.lakeSideHotel.security.WebSecurityConfig;
import com.lakeSideHotel.security.jwt.JwtAccessDeniedHandler;
import com.lakeSideHotel.security.jwt.JwtAuthEntryPoint;
import com.lakeSideHotel.security.jwt.JwtUtils;
import com.lakeSideHotel.security.user.HotelUserDetailsService;
import com.lakeSideHotel.service.IUserService;

@WebMvcTest(UserController.class)
@Import({
        WebSecurityConfig.class,
        JwtAuthEntryPoint.class,
        JwtAccessDeniedHandler.class,
        GlobalExceptionHandler.class
})
class UserControllerMockMvcTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IUserService userService;

    @MockBean
    private JwtUtils jwtUtils;

    @MockBean
    private HotelUserDetailsService userDetailsService;

    @Test
    @WithMockUser(username = "guest@test.com", roles = { "USER" })
    void deleteUser_ownerByEmail_returnsOk() throws Exception {
        doNothing().when(userService).deleteUser("guest@test.com");

        mockMvc.perform(delete("/users/delete/guest@test.com"))
                .andExpect(status().isOk())
                .andExpect(content().string("User deleted successfully"));
    }

    @Test
    @WithMockUser(username = "other@test.com", roles = { "USER" })
    void deleteUser_differentUserNonAdmin_returnsForbidden() throws Exception {
        mockMvc.perform(delete("/users/delete/guest@test.com"))
                .andExpect(status().isForbidden());
    }
}
