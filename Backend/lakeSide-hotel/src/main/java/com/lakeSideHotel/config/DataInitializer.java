package com.lakeSideHotel.config;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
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
import com.lakeSideHotel.model.Room;
import com.lakeSideHotel.model.User;
import com.lakeSideHotel.repository.RoleRepository;
import com.lakeSideHotel.repository.RoomRepository;
import com.lakeSideHotel.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.first-name:Hotel}")
    private String adminFirstName;

    @Value("${app.admin.last-name:Admin}")
    private String adminLastName;

    @Value("${app.demo-guest.email:}")
    private String demoGuestEmail;

    @Value("${app.demo-guest.password:}")
    private String demoGuestPassword;

    @Value("${app.demo-guest.first-name:Demo}")
    private String demoGuestFirstName;

    @Value("${app.demo-guest.last-name:Guest}")
    private String demoGuestLastName;

    @Value("${app.seed-demo-rooms:true}")
    private boolean seedDemoRooms;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Role userRole = ensureRoleExists("ROLE_USER");
        Role adminRole = ensureRoleExists("ROLE_ADMIN");
        seedAdminIfConfigured(adminRole, userRole);
        seedDemoGuestIfConfigured(userRole);

        if (seedDemoRooms) {
            seedDemoRoomsIfAbsent();
            syncMissingOrLegacyRoomImages();
        }
    }

    private void seedAdminIfConfigured(Role adminRole, Role userRole) {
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

    private void seedDemoGuestIfConfigured(Role userRole) {
        if (!StringUtils.hasText(demoGuestEmail) || !StringUtils.hasText(demoGuestPassword)) {
            return;
        }
        String normalizedEmail = demoGuestEmail.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            return;
        }
        User guest = new User();
        guest.setFirstName(demoGuestFirstName.trim());
        guest.setLastName(demoGuestLastName.trim());
        guest.setEmail(normalizedEmail);
        guest.setPassword(passwordEncoder.encode(demoGuestPassword));
        guest.setRoles(Set.of(userRole));
        userRepository.save(guest);
        logger.info("Seeded demo guest user: {}", normalizedEmail);
    }

    private void seedDemoRoomsIfAbsent() {
        List<RoomSeed> demoRooms = List.of(
                new RoomSeed("Single", "Classic Lakeside Single", new BigDecimal("2800"), 1,
                        "An intimate, sun-lit sanctuary tailored for solo travelers, featuring custom teakwood furnishings, plush linen bedding, and peaceful courtyard views.",
                        "High-Speed Wi-Fi,Breakfast Included,Smart TV,Work Desk,Rain Shower",
                        List.of("/images/rooms/single/classic-1.jpg", "/images/rooms/single/classic-2.jpg", "/images/rooms/single/classic-3.jpg")),
                new RoomSeed("Single", "Garden View Solo Studio", new BigDecimal("3200"), 1,
                        "Minimalist studio overlooking our manicured botanical gardens, complete with artisan pour-over coffee bar, blackout drapery, and a calm writing corner.",
                        "High-Speed Wi-Fi,Garden View,Breakfast Included,Coffee Maker,AC",
                        List.of("/images/rooms/single/garden-1.jpg", "/images/rooms/single/garden-2.jpg", "/images/rooms/single/garden-3.jpg")),
                new RoomSeed("Double", "Superior Double Retreat", new BigDecimal("4200"), 2,
                        "Warm contemporary luxury for couples or colleagues, offering a king-size orthopedic mattress, marble vanity bathroom, and curated mini bar.",
                        "High-Speed Wi-Fi,King Bed,Breakfast Included,Mini Bar,24/7 Room Service",
                        List.of("/images/rooms/double/retreat-1.jpg", "/images/rooms/double/retreat-2.jpg", "/images/rooms/double/retreat-3.jpg")),
                new RoomSeed("Double", "Waterfront Twin Double", new BigDecimal("4600"), 2,
                        "Airy waterfront accommodation with twin plush beds, floor-to-ceiling sheer curtains, and a private Juliet balcony catching the morning lake breeze.",
                        "Lake View,High-Speed Wi-Fi,Balcony,Breakfast Included,Laundry Service",
                        List.of("/images/rooms/double/twin-1.jpg", "/images/rooms/double/twin-2.jpg", "/images/rooms/double/twin-3.jpg")),
                new RoomSeed("Deluxe", "Emerald Lake Deluxe", new BigDecimal("6200"), 3,
                        "Spacious corner deluxe room framed by emerald water panoramas, complete with a velvet lounge sofa, soaking tub, and evening turndown service.",
                        "Panoramic Lake View,Soaking Tub,High-Speed Wi-Fi,Breakfast Included,Pool Access,Smart TV",
                        List.of("/images/rooms/deluxe/emerald-1.jpg", "/images/rooms/deluxe/emerald-2.jpg", "/images/rooms/deluxe/emerald-3.jpg")),
                new RoomSeed("Deluxe", "Heritage Terrace Deluxe", new BigDecimal("6800"), 3,
                        "Handcrafted brass accents meet modern serenity on a private sunset terrace overlooking the water, ideal for unhurried weekend escapes.",
                        "Private Terrace,Lake View,High-Speed Wi-Fi,Breakfast Included,Spa Discount,Mini Bar",
                        List.of("/images/rooms/deluxe/heritage-1.jpg", "/images/rooms/deluxe/heritage-2.jpg", "/images/rooms/deluxe/heritage-3.jpg")),
                new RoomSeed("Suite", "Royal Panoramic Suite", new BigDecimal("10500"), 4,
                        "Our flagship waterfront suite featuring a separate living parlor, private dining alcove, freestanding stone bathtub, and complimentary airport chauffeur.",
                        "Separate Living Room,Panoramic Lake View,Airport Chauffeur,Breakfast & High Tea,Spa Bathtub,Butler Service",
                        List.of("/images/rooms/suite/royal-1.jpg", "/images/rooms/suite/royal-2.jpg", "/images/rooms/suite/royal-3.jpg")),
                new RoomSeed("Family", "Grand Family Villa Suite", new BigDecimal("12500"), 6,
                        "Designed for memorable family gatherings with interconnecting sleeping quarters, spacious lounge, lakeside veranda, and kid-friendly dining perks.",
                        "Interconnecting Suite,Private Veranda,Breakfast Included,Parking Space,High-Speed Wi-Fi,Board Games & Smart TV",
                        List.of("/images/rooms/family/villa-1.jpg", "/images/rooms/family/villa-2.jpg", "/images/rooms/family/villa-3.jpg"))
        );

        int seededCount = 0;
        for (RoomSeed seed : demoRooms) {
            if (!roomRepository.existsByTitleIgnoreCase(seed.title())) {
                Room room = new Room();
                room.setRoomType(seed.roomType());
                room.setTitle(seed.title());
                room.setRoomPrice(seed.roomPrice());
                room.setMaxGuests(seed.maxGuests());
                room.setDescription(seed.description());
                room.setAmenities(seed.amenities());
                room.setPhotoUrl(seed.photoUrls().get(0));
                room.setPhotoUrls(new ArrayList<>(seed.photoUrls()));
                roomRepository.save(room);
                seededCount++;
            }
        }
        if (seededCount > 0) {
            logger.info("Seeded {} demo room(s) into database.", seededCount);
        }
    }

    private void syncMissingOrLegacyRoomImages() {
        Map<String, List<String>> imagesByTitle = Map.of(
                "classic lakeside single", List.of("/images/rooms/single/classic-1.jpg", "/images/rooms/single/classic-2.jpg", "/images/rooms/single/classic-3.jpg"),
                "garden view solo studio", List.of("/images/rooms/single/garden-1.jpg", "/images/rooms/single/garden-2.jpg", "/images/rooms/single/garden-3.jpg"),
                "superior double retreat", List.of("/images/rooms/double/retreat-1.jpg", "/images/rooms/double/retreat-2.jpg", "/images/rooms/double/retreat-3.jpg"),
                "waterfront twin double", List.of("/images/rooms/double/twin-1.jpg", "/images/rooms/double/twin-2.jpg", "/images/rooms/double/twin-3.jpg"),
                "emerald lake deluxe", List.of("/images/rooms/deluxe/emerald-1.jpg", "/images/rooms/deluxe/emerald-2.jpg", "/images/rooms/deluxe/emerald-3.jpg"),
                "heritage terrace deluxe", List.of("/images/rooms/deluxe/heritage-1.jpg", "/images/rooms/deluxe/heritage-2.jpg", "/images/rooms/deluxe/heritage-3.jpg"),
                "deluxe suite", List.of("/images/rooms/deluxe/suite-1.jpg", "/images/rooms/deluxe/suite-2.jpg", "/images/rooms/deluxe/suite-3.jpg"),
                "lakeview deluxe suite", List.of("/images/rooms/deluxe/lakeview-1.jpg", "/images/rooms/deluxe/lakeview-2.jpg", "/images/rooms/deluxe/lakeview-3.jpg"),
                "royal panoramic suite", List.of("/images/rooms/suite/royal-1.jpg", "/images/rooms/suite/royal-2.jpg", "/images/rooms/suite/royal-3.jpg"),
                "grand family villa suite", List.of("/images/rooms/family/villa-1.jpg", "/images/rooms/family/villa-2.jpg", "/images/rooms/family/villa-3.jpg"));

        int updatedCount = 0;
        for (Room room : roomRepository.findAll()) {
            String currentUrl = room.getPhotoUrl();
            boolean needsRepair = !StringUtils.hasText(currentUrl)
                    || currentUrl.contains("example.com")
                    || currentUrl.startsWith("/images/rooms/room-");
            if (!needsRepair) {
                continue;
            }

            List<String> resolved = null;
            if (StringUtils.hasText(room.getTitle())) {
                resolved = imagesByTitle.get(room.getTitle().trim().toLowerCase());
            }
            if (resolved == null) {
                resolved = resolveDefaultImagesForType(room.getRoomType());
            }
            if (resolved != null && !resolved.isEmpty()) {
                room.setPhotoUrl(resolved.get(0));
                room.setPhotoUrls(new ArrayList<>(resolved));
                roomRepository.save(room);
                updatedCount++;
            }
        }
        if (updatedCount > 0) {
            logger.info("Synced room image paths for {} existing room(s).", updatedCount);
        }
    }

    private List<String> resolveDefaultImagesForType(String roomType) {
        String type = roomType == null ? "" : roomType.trim().toLowerCase();
        if (type.contains("family")) {
            return List.of("/images/rooms/family/villa-1.jpg", "/images/rooms/family/villa-2.jpg", "/images/rooms/family/villa-3.jpg");
        }
        if (type.contains("deluxe") && type.contains("suite")) {
            return List.of("/images/rooms/deluxe/suite-1.jpg", "/images/rooms/deluxe/suite-2.jpg", "/images/rooms/deluxe/suite-3.jpg");
        }
        if (type.contains("suite")) {
            return List.of("/images/rooms/suite/royal-1.jpg", "/images/rooms/suite/royal-2.jpg", "/images/rooms/suite/royal-3.jpg");
        }
        if (type.contains("deluxe")) {
            return List.of("/images/rooms/deluxe/emerald-1.jpg", "/images/rooms/deluxe/emerald-2.jpg", "/images/rooms/deluxe/emerald-3.jpg");
        }
        if (type.contains("double") || type.contains("twin")) {
            return List.of("/images/rooms/double/retreat-1.jpg", "/images/rooms/double/retreat-2.jpg", "/images/rooms/double/retreat-3.jpg");
        }
        return List.of("/images/rooms/single/classic-1.jpg", "/images/rooms/single/classic-2.jpg", "/images/rooms/single/classic-3.jpg");
    }

    private Role ensureRoleExists(String roleName) {
        return roleRepository.findByName(roleName)
                .orElseGet(() -> {
                    logger.info("Seeding role: {}", roleName);
                    return roleRepository.save(new Role(roleName));
                });
    }

    private record RoomSeed(
            String roomType,
            String title,
            BigDecimal roomPrice,
            int maxGuests,
            String description,
            String amenities,
            List<String> photoUrls) {
    }
}
