package com.upianalyzer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDto {
    private Long totalTransactions;
    private Long failedTransactions;
    private Long delayedTransactions;
    private Long fraudulentTransactions;
    private BigDecimal totalAmount;
    private BigDecimal averageAmount;
    private Double averageFraudScore;
    private Long highRiskTransactions;
    private Long mediumRiskTransactions;
    private Long lowRiskTransactions;
}
