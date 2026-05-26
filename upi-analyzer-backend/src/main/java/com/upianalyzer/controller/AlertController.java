package com.upianalyzer.controller;

import com.upianalyzer.dto.AlertDto;
import com.upianalyzer.security.JwtTokenProvider;
import com.upianalyzer.service.AlertService;
import com.upianalyzer.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alerts")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class AlertController {

    private final AlertService alertService;
    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;

    @GetMapping
    public ResponseEntity<List<AlertDto>> getUserAlerts(
            @RequestHeader("Authorization") String token) {
        String username = jwtTokenProvider.getUsernameFromToken(token.substring(7));
        var user = userService.findByUsername(username);

        return ResponseEntity.ok(alertService.getUserAlerts(user.getId()));
    }

    @GetMapping("/unread")
    public ResponseEntity<List<AlertDto>> getUnreadAlerts(
            @RequestHeader("Authorization") String token) {
        String username = jwtTokenProvider.getUsernameFromToken(token.substring(7));
        var user = userService.findByUsername(username);

        return ResponseEntity.ok(alertService.getUserUnreadAlerts(user.getId()));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        alertService.markAsRead(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/mark-all-read")
    public ResponseEntity<Void> markAllAsRead(
            @RequestHeader("Authorization") String token) {
        String username = jwtTokenProvider.getUsernameFromToken(token.substring(7));
        var user = userService.findByUsername(username);

        alertService.markAllAsRead(user.getId());
        return ResponseEntity.ok().build();
    }
}
