package com.lakeSideHotel.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.lakeSideHotel.exception.RoleAlreadyExistException;
import com.lakeSideHotel.model.Role;
import com.lakeSideHotel.model.User;
import com.lakeSideHotel.request.RoleRequest;
import com.lakeSideHotel.response.RoleResponse;
import com.lakeSideHotel.response.UserResponse;
import com.lakeSideHotel.service.IRoleService;
import com.lakeSideHotel.service.IUserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/roles")
@PreAuthorize("hasRole('ROLE_ADMIN')")
@RequiredArgsConstructor
public class RoleController {

    private final IRoleService roleService;
    private final IUserService userService;

    @GetMapping("/all-roles")
    public ResponseEntity<List<RoleResponse>> getAllRoles() {
        List<RoleResponse> roles = roleService.getRoles().stream()
                .map(role -> new RoleResponse(role.getId(), role.getName()))
                .toList();
        return ResponseEntity.ok(roles);
    }

    @PostMapping("/create-new-role")
    public ResponseEntity<String> createRole(@Valid @RequestBody RoleRequest roleRequest) {
        try {
            roleService.createRole(new Role(roleRequest.getName()));
            return ResponseEntity.status(HttpStatus.CREATED).body("New role created successfully!");
        } catch (RoleAlreadyExistException re) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(re.getMessage());
        }
    }

    @DeleteMapping("/delete/{roleId}")
    public ResponseEntity<Void> deleteRole(@PathVariable("roleId") Long roleId) {
        roleService.deleteRole(roleId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/remove-all-users-from-role/{roleId}")
    public ResponseEntity<RoleResponse> removeAllUsersFromRole(@PathVariable("roleId") Long roleId) {
        Role role = roleService.removeAllUsersFromRole(roleId);
        return ResponseEntity.ok(new RoleResponse(role.getId(), role.getName()));
    }

    @PostMapping("/remove-user-from-role")
    public ResponseEntity<UserResponse> removeUserFromRole(
            @RequestParam("userId") Long userId,
            @RequestParam("roleId") Long roleId) {
        User user = roleService.removeUserFromRole(userId, roleId);
        return ResponseEntity.ok(userService.toUserResponse(user));
    }

    @PostMapping("/assign-user-to-role")
    public ResponseEntity<UserResponse> assignUserToRole(
            @RequestParam("userId") Long userId,
            @RequestParam("roleId") Long roleId) {
        User user = roleService.assignRoleToUser(userId, roleId);
        return ResponseEntity.ok(userService.toUserResponse(user));
    }
}
