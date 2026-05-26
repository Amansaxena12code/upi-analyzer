package com.upianalyzer.config;

import com.upianalyzer.entity.User;
import com.upianalyzer.entity.UserRole;
import com.upianalyzer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create test user if it doesn't exist
        if (userRepository.findByUsername("user@example.com").isEmpty()) {
            User testUser = User.builder()
                    .username("user@example.com")
                    .email("user@example.com")
                    .password(passwordEncoder.encode("password123"))
                    .firstName("Test")
                    .lastName("User")
                    .phoneNumber("9999999999")
                    .upiId("testuser@upi")
                    .role(UserRole.USER)
                    .active(true)
                    .build();
            userRepository.save(testUser);
            System.out.println("Test user created successfully!");
        } else {
            System.out.println("Test user already exists!");
        }
    }
}
