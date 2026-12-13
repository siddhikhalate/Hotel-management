package com.lakeSideHotel.service;

import java.util.List;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lakeSideHotel.exception.ResourceNotFoundException;
import com.lakeSideHotel.exception.RoleAlreadyExistException;
import com.lakeSideHotel.exception.UserAlreadyExistsException;
import com.lakeSideHotel.model.Role;
import com.lakeSideHotel.model.User;
import com.lakeSideHotel.repository.RoleRepository;
import com.lakeSideHotel.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RoleService implements IRoleService {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;

    @Override
    public List<Role> getRoles() {
        return roleRepository.findAll();
    }

    @Override
    public Role createRole(Role theRole) {
        String rawName = theRole.getName().trim().toUpperCase();
        String roleName = rawName.startsWith("ROLE_") ? rawName : "ROLE_" + rawName;
        if (roleRepository.existsByName(roleName)) {
            throw new RoleAlreadyExistException(roleName + " already exists");
        }
        return roleRepository.save(new Role(roleName));
    }

    @Override
    @Transactional
    public void deleteRole(Long roleId) {
        this.removeAllUsersFromRole(roleId);
        roleRepository.deleteById(roleId);
    }

    @Override
    public Role findByName(String name) {
        return roleRepository.findByName(name)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + name));
    }

    @Override
    @Transactional
    public User removeUserFromRole(Long userId, Long roleId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with id: " + userId));
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + roleId));

        if (!role.getUsers().contains(user)) {
            throw new ResourceNotFoundException("User does not have role " + role.getName());
        }

        role.removeUserFromRole(user);
        roleRepository.save(role);
        return user;
    }

    @Override
    @Transactional
    public User assignRoleToUser(Long userId, Long roleId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with id: " + userId));
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + roleId));

        if (user.getRoles().contains(role)) {
            throw new UserAlreadyExistsException(
                    user.getEmail() + " is already assigned to the " + role.getName() + " role");
        }

        role.assignRoleToUser(user);
        roleRepository.save(role);
        return user;
    }

    @Override
    @Transactional
    public Role removeAllUsersFromRole(Long roleId) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + roleId));
        role.removeAllUsersFromRole();
        return roleRepository.save(role);
    }
}
