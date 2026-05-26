package com.upianalyzer.service;

import com.upianalyzer.dto.AlertDto;
import com.upianalyzer.entity.*;
import com.upianalyzer.repository.AlertRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AlertService {

    private final AlertRepository alertRepository;

    public Alert createAlert(User user, Transaction transaction, AlertType alertType,
                            AlertSeverity severity, String message, String description) {
        Alert alert = Alert.builder()
                .user(user)
                .transaction(transaction)
                .alertType(alertType)
                .severity(severity)
                .message(message)
                .description(description)
                .read(false)
                .notificationSent(false)
                .build();

        return alertRepository.save(alert);
    }

    public Alert createAlert(User user, AlertType alertType, AlertSeverity severity,
                            String message, String description) {
        return createAlert(user, null, alertType, severity, message, description);
    }

    public List<AlertDto> getUserAlerts(Long userId) {
        return alertRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<AlertDto> getUserUnreadAlerts(Long userId) {
        return alertRepository.findByUserIdAndRead(userId, false)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public Alert markAsRead(Long alertId) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("Alert not found"));
        alert.setRead(true);
        return alertRepository.save(alert);
    }

    public void markAllAsRead(Long userId) {
        alertRepository.findByUserIdAndRead(userId, false)
                .forEach(alert -> {
                    alert.setRead(true);
                    alertRepository.save(alert);
                });
    }

    private AlertDto convertToDto(Alert alert) {
        return AlertDto.builder()
                .id(alert.getId())
                .userId(alert.getUser().getId())
                .transactionId(alert.getTransaction() != null ? alert.getTransaction().getId() : null)
                .alertType(alert.getAlertType())
                .severity(alert.getSeverity())
                .message(alert.getMessage())
                .description(alert.getDescription())
                .read(alert.getRead())
                .notificationSent(alert.getNotificationSent())
                .createdAt(alert.getCreatedAt())
                .build();
    }
}
