package com.upianalyzer.controller;

import com.upianalyzer.dto.AuthRequestDto;
import com.upianalyzer.dto.AuthResponseDto;
import com.upianalyzer.dto.UserDto;
import com.upianalyzer.entity.User;
import com.upianalyzer.security.JwtTokenProvider;
import com.upianalyzer.security.UserPrincipal;
import com.upianalyzer.service.UserService;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserService userService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@RequestBody AuthRequestDto request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(),
                            request.getPassword()
                    )
            );

            User user = userService.findByUsername(request.getUsername());
            String token = jwtTokenProvider.generateToken(authentication);
            String refreshToken = jwtTokenProvider.generateRefreshToken(user.getUsername());

            AuthResponseDto response = AuthResponseDto.builder()
                    .token(token)
                    .refreshToken(refreshToken)
                    .user(userService.getUserDto(user))
                    .expiresIn(86400L)
                    .build();

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(AuthResponseDto.builder()
                            .error("Invalid username or password")
                            .build());
        }
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDto> register(@RequestBody RegisterRequest request) {
        try {
            User user = userService.registerUser(
                    request.getUsername(),
                    request.getEmail(),
                    request.getPassword(),
                    request.getFirstName(),
                    request.getLastName(),
                    request.getPhoneNumber(),
                    request.getUpiId()
            );

            String token = jwtTokenProvider.generateToken(UserPrincipal.create(user));
            String refreshToken = jwtTokenProvider.generateRefreshToken(user.getUsername());

            AuthResponseDto response = AuthResponseDto.builder()
                    .token(token)
                    .refreshToken(refreshToken)
                    .user(userService.getUserDto(user))
                    .expiresIn(86400L)
                    .build();

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(AuthResponseDto.builder()
                            .error(e.getMessage())
                            .build());
        }
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser(@RequestHeader("Authorization") String token) {
        try {
            String username = jwtTokenProvider.getUsernameFromToken(extractBearerToken(token));
            User user = userService.findByUsername(username);
            return ResponseEntity.ok(userService.getUserDto(user));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponseDto> refreshToken(@RequestHeader("Authorization") String refreshToken) {
        try {
            String token = extractBearerToken(refreshToken);
            if (jwtTokenProvider.validateToken(token)) {
                String username = jwtTokenProvider.getUsernameFromToken(token);
                User user = userService.findByUsername(username);
                String newToken = jwtTokenProvider.generateToken(UserPrincipal.create(user));
                AuthResponseDto response = AuthResponseDto.builder()
                        .token(newToken)
                        .refreshToken(token)
                        .user(userService.getUserDto(user))
                        .expiresIn(86400L)
                        .build();

                return ResponseEntity.ok(response);
            }
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<AuthResponseDto> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        try {
            userService.resetPassword(
                    request.getUsernameOrEmail(),
                    request.getNewPassword(),
                    request.getConfirmPassword()
            );

            return ResponseEntity.ok(AuthResponseDto.builder()
                    .error("Password reset successful")
                    .build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(AuthResponseDto.builder()
                            .error(e.getMessage())
                            .build());
        }
    }

    private String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Authorization header must start with Bearer");
        }
        return authorizationHeader.substring(7);
    }

    @Data
    @NoArgsConstructor
    static class RegisterRequest {
        private String username;
        private String email;
        private String password;
        private String firstName;
        private String lastName;
        private String phoneNumber;
        private String upiId;
    }

    @Data
    @NoArgsConstructor
    static class ForgotPasswordRequest {
        private String usernameOrEmail;
        private String newPassword;
        private String confirmPassword;
    }
}
