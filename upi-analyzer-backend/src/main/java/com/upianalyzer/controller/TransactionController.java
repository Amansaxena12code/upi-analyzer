package com.upianalyzer.controller;

import com.upianalyzer.dto.AnalyticsDto;
import com.upianalyzer.dto.TransactionDto;
import com.upianalyzer.entity.TransactionType;
import com.upianalyzer.exception.BadRequestException;
import com.upianalyzer.security.JwtTokenProvider;
import com.upianalyzer.service.AnalyticsService;
import com.upianalyzer.service.TransactionService;
import com.upianalyzer.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/transactions")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class TransactionController {

    private final TransactionService transactionService;
    private final AnalyticsService analyticsService;
    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping
    public ResponseEntity<TransactionDto> createTransaction(
            @RequestHeader("Authorization") String token,
            @RequestBody CreateTransactionRequest request) {
        String username = jwtTokenProvider.getUsernameFromToken(token.substring(7));
        var user = userService.findByUsername(username);

        var transaction = transactionService.createTransaction(
                user,
                request.getSenderUpi(),
                request.getReceiverUpi(),
                request.getAmount(),
                parseTransactionType(request.getType()),
                request.getDescription()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(transactionService.getTransactionById(transaction.getId()));
    }

    @GetMapping
    public ResponseEntity<List<TransactionDto>> getUserTransactions(
            @RequestHeader("Authorization") String token) {
        String username = jwtTokenProvider.getUsernameFromToken(token.substring(7));
        var user = userService.findByUsername(username);

        return ResponseEntity.ok(transactionService.getUserTransactions(user.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionDto> getTransaction(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token) {
        return ResponseEntity.ok(transactionService.getTransactionById(id));
    }

    @GetMapping("/flagged/list")
    public ResponseEntity<List<TransactionDto>> getFlaggedTransactions(
            @RequestHeader("Authorization") String token) {
        String username = jwtTokenProvider.getUsernameFromToken(token.substring(7));
        var user = userService.findByUsername(username);

        return ResponseEntity.ok(transactionService.getFlaggedTransactions(user.getId()));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Void> updateTransactionStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request) {
        transactionService.updateTransactionStatus(id, 
                com.upianalyzer.entity.TransactionStatus.valueOf(request.getStatus()));
        return ResponseEntity.ok().build();
    }

    @GetMapping("/analytics/summary")
    public ResponseEntity<AnalyticsDto> getAnalytics(
            @RequestHeader("Authorization") String token) {
        String username = jwtTokenProvider.getUsernameFromToken(token.substring(7));
        var user = userService.findByUsername(username);

        return ResponseEntity.ok(analyticsService.getUserAnalytics(user.getId()));
    }

    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    static class CreateTransactionRequest {
        private String senderUpi;
        private String receiverUpi;
        private BigDecimal amount;
        private String type;
        private String description;
    }

    @lombok.Data
    @lombok.AllArgsConstructor
    @lombok.NoArgsConstructor
    static class UpdateStatusRequest {
        private String status;
    }

    private TransactionType parseTransactionType(String type) {
        try {
            return TransactionType.valueOf(type);
        } catch (IllegalArgumentException | NullPointerException ex) {
            throw new BadRequestException("Invalid transaction type: " + type);
        }
    }
}
