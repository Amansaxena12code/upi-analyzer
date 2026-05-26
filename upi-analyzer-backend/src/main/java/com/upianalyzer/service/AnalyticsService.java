package com.upianalyzer.service;

import com.upianalyzer.dto.AnalyticsDto;
import com.upianalyzer.entity.RiskLevel;
import com.upianalyzer.entity.Transaction;
import com.upianalyzer.entity.TransactionStatus;
import com.upianalyzer.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class AnalyticsService {

    private final TransactionRepository transactionRepository;

    public AnalyticsDto getUserAnalytics(Long userId) {
        List<Transaction> userTransactions = transactionRepository.findByUserId(userId);

        long totalTransactions = userTransactions.size();
        long failedTransactions = userTransactions.stream()
                .filter(t -> t.getStatus() == TransactionStatus.FAILED)
                .count();
        long delayedTransactions = userTransactions.stream()
                .filter(t -> t.getStatus() == TransactionStatus.DELAYED)
                .count();
        long fraudulentTransactions = userTransactions.stream()
                .filter(Transaction::getFlagged)
                .count();

        BigDecimal totalAmount = userTransactions.stream()
                .filter(t -> t.getStatus() == TransactionStatus.SUCCESS)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal averageAmount = totalAmount.equals(BigDecimal.ZERO) ? BigDecimal.ZERO :
                totalAmount.divide(BigDecimal.valueOf(userTransactions.size()));

        Double averageFraudScore = userTransactions.stream()
                .mapToDouble(Transaction::getFraudScore)
                .average()
                .orElse(0.0);

        long highRiskTransactions = userTransactions.stream()
                .filter(t -> t.getRiskLevel() == RiskLevel.CRITICAL || t.getRiskLevel() == RiskLevel.HIGH)
                .count();
        long mediumRiskTransactions = userTransactions.stream()
                .filter(t -> t.getRiskLevel() == RiskLevel.MEDIUM)
                .count();
        long lowRiskTransactions = userTransactions.stream()
                .filter(t -> t.getRiskLevel() == RiskLevel.LOW)
                .count();

        return AnalyticsDto.builder()
                .totalTransactions(totalTransactions)
                .failedTransactions(failedTransactions)
                .delayedTransactions(delayedTransactions)
                .fraudulentTransactions(fraudulentTransactions)
                .totalAmount(totalAmount)
                .averageAmount(averageAmount)
                .averageFraudScore(averageFraudScore)
                .highRiskTransactions(highRiskTransactions)
                .mediumRiskTransactions(mediumRiskTransactions)
                .lowRiskTransactions(lowRiskTransactions)
                .build();
    }
}
