package com.upianalyzer.dto;

import com.upianalyzer.entity.AlertSeverity;
import com.upianalyzer.entity.AlertType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertDto {
    private Long id;
    private Long userId;
    private Long transactionId;
    private AlertType alertType;
    private AlertSeverity severity;
    private String message;
    private String description;
    private Boolean read;
    private Boolean notificationSent;
    private LocalDateTime createdAt;
}
