package com.lakeSideHotel.config;

import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.lakeSideHotel.model.Role;
import com.lakeSideHotel.model.User;
import com.lakeSideHotel.repository.RoleRepository;
import com.lakeSideHotel.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.first-name:Hotel}")
    private String adminFirstName;

    @Value("${app.admin.last-name:Admin}")
    private String adminLastName;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Role userRole = ensureRoleExists("ROLE_USER");
        Role adminRole = ensureRoleExists("ROLE_ADMIN");

        if (!StringUtils.hasText(adminEmail) || !StringUtils.hasText(adminPassword)) {
            logger.info("ADMIN_EMAIL or ADMIN_PASSWORD not configured; skipping admin user seeding.");
            return;
        }

        String normalizedEmail = adminEmail.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            logger.debug("Admin user already exists for {}", normalizedEmail);
            return;
        }

        User admin = new User();
        admin.setFirstName(adminFirstName.trim());
        admin.setLastName(adminLastName.trim());
        admin.setEmail(normalizedEmail);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRoles(Set.of(adminRole, userRole));
        userRepository.save(admin);

        logger.info("Seeded initial admin user: {}", normalizedEmail);
    }

    private Role ensureRoleExists(String roleName) {
        return roleRepository.findByName(roleName)
                .orElseGet(() -> {
                    logger.info("Seeding role: {}", roleName);
                    return roleRepository.save(new Role(roleName));
                });
    }
}
