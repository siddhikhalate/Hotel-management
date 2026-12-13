package com.lakeSideHotel.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.parameters.P;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lakeSideHotel.response.UserResponse;
import com.lakeSideHotel.service.IUserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final IUserService userService;

    @GetMapping("/all")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<List<UserResponse>> getUsers() {
        return ResponseEntity.ok(userService.getUsers());
    }

    @GetMapping("/{email}")
    @PreAuthorize("hasRole('ROLE_ADMIN') or #email.equalsIgnoreCase(authentication.name)")
    public ResponseEntity<UserResponse> getUserByEmail(@PathVariable("email") @P("email") String email) {
        return ResponseEntity.ok(userService.getUserResponse(email));
    }

    @DeleteMapping("/delete/{userId}")
    @PreAuthorize("hasRole('ROLE_ADMIN') or #email.equalsIgnoreCase(authentication.name)")
    public ResponseEntity<String> deleteUser(@PathVariable("userId") @P("email") String email) {
        userService.deleteUser(email);
        return ResponseEntity.ok("User deleted successfully");
    }
}
