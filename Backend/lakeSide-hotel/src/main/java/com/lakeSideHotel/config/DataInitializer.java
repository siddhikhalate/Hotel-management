package com.lakeSideHotel.config;

import java.math.BigDecimal;
import java.util.List;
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

    @Value("${app.seed-demo-rooms:true}")
    private boolean seedDemoRooms;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Role userRole = ensureRoleExists("ROLE_USER");
        Role adminRole = ensureRoleExists("ROLE_ADMIN");
        seedAdminIfConfigured(adminRole, userRole);

        if (seedDemoRooms) {
            seedDemoRoomsIfAbsent();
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

    private void seedDemoRoomsIfAbsent() {
        List<RoomSeed> demoRooms = List.of(
                new RoomSeed("Single", "Classic Lakeside Single", new BigDecimal("2800"), 1,
                        "An intimate, sun-lit sanctuary tailored for solo travelers, featuring custom teakwood furnishings, plush linen bedding, and peaceful courtyard views.",
                        "High-Speed Wi-Fi,Breakfast Included,Smart TV,Work Desk,Rain Shower",
                        List.of("/images/rooms/room-1/1.jpg", "/images/rooms/room-1/2.jpg", "/images/rooms/room-1/3.jpg")),
                new RoomSeed("Single", "Garden View Solo Studio", new BigDecimal("3200"), 1,
                        "Minimalist studio overlooking our manicured botanical gardens, complete with artisan pour-over coffee bar, blackout drapery, and a calm writing corner.",
                        "High-Speed Wi-Fi,Garden View,Breakfast Included,Coffee Maker,AC",
                        List.of("/images/rooms/room-2/1.jpg", "/images/rooms/room-2/2.jpg", "/images/rooms/room-2/3.jpg")),
                new RoomSeed("Double", "Superior Double Retreat", new BigDecimal("4200"), 2,
                        "Warm contemporary luxury for couples or colleagues, offering a king-size orthopedic mattress, marble vanity bathroom, and curated mini bar.",
                        "High-Speed Wi-Fi,King Bed,Breakfast Included,Mini Bar,24/7 Room Service",
                        List.of("/images/rooms/room-3/1.jpg", "/images/rooms/room-3/2.jpg", "/images/rooms/room-3/3.jpg")),
                new RoomSeed("Double", "Waterfront Twin Double", new BigDecimal("4600"), 2,
                        "Airy waterfront accommodation with twin plush beds, floor-to-ceiling sheer curtains, and a private Juliet balcony catching the morning lake breeze.",
                        "Lake View,High-Speed Wi-Fi,Balcony,Breakfast Included,Laundry Service",
                        List.of("/images/rooms/room-4/1.jpg", "/images/rooms/room-4/2.jpg", "/images/rooms/room-4/3.jpg")),
                new RoomSeed("Deluxe", "Emerald Lake Deluxe", new BigDecimal("6200"), 3,
                        "Spacious corner deluxe room framed by emerald water panoramas, complete with a velvet lounge sofa, soaking tub, and evening turndown service.",
                        "Panoramic Lake View,Soaking Tub,High-Speed Wi-Fi,Breakfast Included,Pool Access,Smart TV",
                        List.of("/images/rooms/room-5/1.jpg", "/images/rooms/room-5/2.jpg", "/images/rooms/room-5/3.jpg")),
                new RoomSeed("Deluxe", "Heritage Terrace Deluxe", new BigDecimal("6800"), 3,
                        "Handcrafted brass accents meet modern serenity on a private sunset terrace overlooking the water, ideal for unhurried weekend escapes.",
                        "Private Terrace,Lake View,High-Speed Wi-Fi,Breakfast Included,Spa Discount,Mini Bar",
                        List.of("/images/rooms/room-6/1.jpg", "/images/rooms/room-6/2.jpg", "/images/rooms/room-6/3.jpg")),
                new RoomSeed("Suite", "Royal Panoramic Suite", new BigDecimal("10500"), 4,
                        "Our flagship waterfront suite featuring a separate living parlor, private dining alcove, freestanding stone bathtub, and complimentary airport chauffeur.",
                        "Separate Living Room,Panoramic Lake View,Airport Chauffeur,Breakfast & High Tea,Spa Bathtub,Butler Service",
                        List.of("/images/rooms/room-7/1.jpg", "/images/rooms/room-7/2.jpg", "/images/rooms/room-7/3.jpg")),
                new RoomSeed("Family", "Grand Family Villa Suite", new BigDecimal("12500"), 6,
                        "Designed for memorable family gatherings with interconnecting sleeping quarters, spacious lounge, lakeside veranda, and kid-friendly dining perks.",
                        "Interconnecting Suite,Private Veranda,Breakfast Included,Parking Space,High-Speed Wi-Fi,Board Games & Smart TV",
                        List.of("/images/rooms/room-8/1.jpg", "/images/rooms/room-8/2.jpg", "/images/rooms/room-8/3.jpg"))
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
                room.setPhotoUrls(seed.photoUrls());
                roomRepository.save(room);
                seededCount++;
            }
        }
        if (seededCount > 0) {
            logger.info("Seeded {} demo room(s) into database.", seededCount);
        }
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
