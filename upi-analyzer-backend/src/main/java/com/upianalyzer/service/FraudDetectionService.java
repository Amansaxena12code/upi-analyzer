package com.upianalyzer.service;

import com.upianalyzer.entity.*;
import com.upianalyzer.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FraudDetectionService {

    private static final int FRAUD_SCORE_SCALE = 8;

    private final TransactionRepository transactionRepository;

    @Value("${app.fraud.high-risk-threshold:0.7}")
    private Double highRiskThreshold;

    @Value("${app.fraud.medium-risk-threshold:0.4}")
    private Double mediumRiskThreshold;

    public Double calculateFraudScore(Transaction transaction) {
        double fraudScore = 0.0;

        // Rule 1: Transaction frequency analysis (30% weight)
        fraudScore += getFrequencyAnomalyScore(transaction) * 0.3;

        // Rule 2: Amount anomaly detection (25% weight)
        fraudScore += getAmountAnomalyScore(transaction) * 0.25;

        // Rule 3: Failure rate analysis (20% weight)
        fraudScore += getFailureRateScore(transaction) * 0.2;

        // Rule 4: Time-based patterns (15% weight)
        fraudScore += getTimePatternScore(transaction) * 0.15;

        // Rule 5: UPI ID reputation (10% weight)
        fraudScore += getUpiReputationScore(transaction) * 0.1;

        return Math.min(fraudScore, 1.0);
    }

    private Double getFrequencyAnomalyScore(Transaction transaction) {
        long transactionsLast24Hours = transactionRepository
                .countTransactionsByUserIdInDateRange(
                        transaction.getUser().getId(),
                        LocalDateTime.now().minusHours(24),
                        LocalDateTime.now()
                );

        // Score based on frequency: more than 50 transactions in 24 hours is suspicious
        if (transactionsLast24Hours > 50) {
            return 1.0;
        } else if (transactionsLast24Hours > 30) {
            return 0.7;
        } else if (transactionsLast24Hours > 20) {
            return 0.5;
        } else if (transactionsLast24Hours > 10) {
            return 0.2;
        }
        return 0.0;
    }

    private Double getAmountAnomalyScore(Transaction transaction) {
        List<Transaction> userTransactions = transactionRepository
                .findByUserId(transaction.getUser().getId());

        if (userTransactions.isEmpty()) {
            return 0.0;
        }

        BigDecimal averageAmount = userTransactions.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(userTransactions.size()), FRAUD_SCORE_SCALE, RoundingMode.HALF_UP);

        BigDecimal currentAmount = transaction.getAmount();
        BigDecimal deviation = currentAmount.subtract(averageAmount).abs();
        BigDecimal baselineAmount = averageAmount.compareTo(BigDecimal.ZERO) == 0 ? BigDecimal.ONE : averageAmount;
        BigDecimal percentageDeviation = deviation.divide(baselineAmount, FRAUD_SCORE_SCALE, RoundingMode.HALF_UP);

        // Score based on amount deviation
        if (percentageDeviation.doubleValue() > 5.0) {
            return 1.0;
        } else if (percentageDeviation.doubleValue() > 3.0) {
            return 0.7;
        } else if (percentageDeviation.doubleValue() > 1.5) {
            return 0.4;
        } else if (percentageDeviation.doubleValue() > 0.5) {
            return 0.2;
        }
        return 0.0;
    }

    private Double getFailureRateScore(Transaction transaction) {
        long totalTransactions = transactionRepository
                .countTransactionsByUserIdInDateRange(
                        transaction.getUser().getId(),
                        LocalDateTime.now().minusDays(7),
                        LocalDateTime.now()
                );

        if (totalTransactions == 0) {
            return 0.0;
        }

        long failedTransactions = transactionRepository
                .countFailedTransactionsByUserId(transaction.getUser().getId());

        double failureRate = (double) failedTransactions / totalTransactions;

        // Score based on failure rate
        if (failureRate > 0.5) {
            return 1.0;
        } else if (failureRate > 0.3) {
            return 0.7;
        } else if (failureRate > 0.15) {
            return 0.4;
        }
        return 0.0;
    }

    private Double getTimePatternScore(Transaction transaction) {
        LocalDateTime txnTime = transaction.getTransactionDatetime();
        int hour = txnTime.getHour();

        // High risk if transaction at odd hours (11 PM to 5 AM)
        if ((hour >= 23 || hour <= 5)) {
            // Check if this is unusual for the user
            long oddHourTransactions = transactionRepository
                    .findByUserId(transaction.getUser().getId()).stream()
                    .filter(t -> {
                        int h = t.getTransactionDatetime().getHour();
                        return (h >= 23 || h <= 5);
                    })
                    .count();

            if (oddHourTransactions < 3) {
                return 0.6;
            }
        }
        return 0.0;
    }

    private Double getUpiReputationScore(Transaction transaction) {
        // Check if receiver UPI has high transaction failure rate
        List<Transaction> receiverTransactions = transactionRepository
                .findAll().stream()
                .filter(t -> t.getReceiverUpi().equals(transaction.getReceiverUpi()))
                .toList();

        if (receiverTransactions.isEmpty()) {
            return 0.0;
        }

        long failedWithReceiver = receiverTransactions.stream()
                .filter(t -> t.getStatus() == TransactionStatus.FAILED)
                .count();

        double failureRate = (double) failedWithReceiver / receiverTransactions.size();

        if (failureRate > 0.5) {
            return 0.8;
        } else if (failureRate > 0.3) {
            return 0.5;
        }
        return 0.0;
    }

    public RiskLevel determineRiskLevel(Double fraudScore) {
        if (fraudScore >= highRiskThreshold) {
            return RiskLevel.CRITICAL;
        } else if (fraudScore >= mediumRiskThreshold) {
            return RiskLevel.HIGH;
        } else if (fraudScore >= 0.2) {
            return RiskLevel.MEDIUM;
        }
        return RiskLevel.LOW;
    }
}
