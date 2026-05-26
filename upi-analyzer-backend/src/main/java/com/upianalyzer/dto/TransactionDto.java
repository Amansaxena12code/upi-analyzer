package com.upianalyzer.dto;

import com.upianalyzer.entity.RiskLevel;
import com.upianalyzer.entity.TransactionStatus;
import com.upianalyzer.entity.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionDto {
    private Long id;
    private String transactionId;
    private String senderUpi;
    private String receiverUpi;
    private BigDecimal amount;
    private TransactionStatus status;
    private TransactionType type;
    private String description;
    private LocalDateTime transactionDatetime;
    private Double fraudScore;
    private RiskLevel riskLevel;
    private Boolean flagged;
    private String flagReason;
    private LocalDateTime createdAt;
}
