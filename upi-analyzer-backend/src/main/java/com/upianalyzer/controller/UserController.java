package com.upianalyzer.controller;

import com.upianalyzer.dto.UserDto;
import com.upianalyzer.security.JwtTokenProvider;
import com.upianalyzer.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;

    @GetMapping("/profile")
    public ResponseEntity<UserDto> getUserProfile(
            @RequestHeader("Authorization") String token) {
        String username = jwtTokenProvider.getUsernameFromToken(token.substring(7));
        var user = userService.findByUsername(username);
        return ResponseEntity.ok(userService.getUserDto(user));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDto> updateUserProfile(
            @RequestHeader("Authorization") String token,
            @RequestBody UserDto userDto) {
        String username = jwtTokenProvider.getUsernameFromToken(token.substring(7));
        var user = userService.findByUsername(username);
        var updatedUser = userService.updateUser(user.getId(), userDto);
        return ResponseEntity.ok(userService.getUserDto(updatedUser));
    }
}
