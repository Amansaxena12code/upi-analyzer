package com.upianalyzer.service;

import com.upianalyzer.dto.TransactionDto;
import com.upianalyzer.entity.*;
import com.upianalyzer.exception.ResourceNotFoundException;
import com.upianalyzer.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final FraudDetectionService fraudDetectionService;
    private final AlertService alertService;

    public Transaction createTransaction(User user, String senderUpi, String receiverUpi, BigDecimal amount,
                                         TransactionType type, String description) {
        String transactionId = "TXN_" + UUID.randomUUID().toString().substring(0, 12);

        Transaction transaction = Transaction.builder()
                .transactionId(transactionId)
                .user(user)
                .senderUpi(senderUpi)
                .receiverUpi(receiverUpi)
                .amount(amount)
                .type(type)
                .status(TransactionStatus.PENDING)
                .description(description)
                .transactionDatetime(LocalDateTime.now())
                .fraudScore(0.0)
                .riskLevel(RiskLevel.LOW)
                .flagged(false)
                .build();

        // Calculate fraud score
        Double fraudScore = fraudDetectionService.calculateFraudScore(transaction);
        transaction.setFraudScore(fraudScore);

        // Determine risk level
        RiskLevel riskLevel = fraudDetectionService.determineRiskLevel(fraudScore);
        transaction.setRiskLevel(riskLevel);

        // Check for fraud
        if (fraudScore > 0.7) {
            transaction.setFlagged(true);
            transaction.setFlagReason("High fraud probability detected");
            transaction.setStatus(TransactionStatus.FAILED);
            alertService.createAlert(user, transaction, AlertType.FRAUD_DETECTED, AlertSeverity.CRITICAL,
                    "Fraud Detected", "High fraud score detected for transaction");
        }

        Transaction savedTransaction = transactionRepository.save(transaction);

        // Create alerts based on risk level
        if (riskLevel == RiskLevel.HIGH) {
            alertService.createAlert(user, transaction, AlertType.SUSPICIOUS_ACTIVITY, AlertSeverity.HIGH,
                    "Suspicious Activity", "High-risk transaction detected");
        } else if (riskLevel == RiskLevel.MEDIUM) {
            alertService.createAlert(user, transaction, AlertType.UNUSUAL_PATTERN, AlertSeverity.MEDIUM,
                    "Unusual Pattern", "Unusual transaction pattern detected");
        }

        return savedTransaction;
    }

    public void updateTransactionStatus(Long transactionId, TransactionStatus status) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        transaction.setStatus(status);

        if (status == TransactionStatus.FAILED) {
            if (!transaction.getFlagged()) {
                alertService.createAlert(transaction.getUser(), transaction, AlertType.FAILED_TRANSACTION,
                        AlertSeverity.MEDIUM, "Transaction Failed", "Your transaction has failed");
            }
        } else if (status == TransactionStatus.DELAYED) {
            alertService.createAlert(transaction.getUser(), transaction, AlertType.DELAYED_TRANSACTION,
                    AlertSeverity.LOW, "Transaction Delayed", "Your transaction is delayed");
        }

        transactionRepository.save(transaction);
    }

    public List<TransactionDto> getUserTransactions(Long userId) {
        return transactionRepository.findByUserIdOrderByTransactionDatetimeDesc(userId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<TransactionDto> getFlaggedTransactions(Long userId) {
        return transactionRepository.findByFlaggedAndUserId(true, userId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public TransactionDto getTransactionById(Long id) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        return convertToDto(transaction);
    }

    private TransactionDto convertToDto(Transaction transaction) {
        return TransactionDto.builder()
                .id(transaction.getId())
                .transactionId(transaction.getTransactionId())
                .senderUpi(transaction.getSenderUpi())
                .receiverUpi(transaction.getReceiverUpi())
                .amount(transaction.getAmount())
                .status(transaction.getStatus())
                .type(transaction.getType())
                .description(transaction.getDescription())
                .transactionDatetime(transaction.getTransactionDatetime())
                .fraudScore(transaction.getFraudScore())
                .riskLevel(transaction.getRiskLevel())
                .flagged(transaction.getFlagged())
                .flagReason(transaction.getFlagReason())
                .createdAt(transaction.getCreatedAt())
                .build();
    }
}
