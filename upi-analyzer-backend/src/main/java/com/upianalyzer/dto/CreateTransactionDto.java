package com.upianalyzer.dto;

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
public class CreateTransactionDto {
    private String senderUpi;
    private String receiverUpi;
    private BigDecimal amount;
    @Builder.Default
    private TransactionStatus status = TransactionStatus.PENDING;
    private TransactionType type;
    private String description;
    private LocalDateTime transactionDatetime;
}
