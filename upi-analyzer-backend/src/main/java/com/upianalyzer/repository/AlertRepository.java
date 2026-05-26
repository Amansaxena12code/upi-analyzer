package com.upianalyzer.repository;

import com.upianalyzer.entity.Alert;
import com.upianalyzer.entity.AlertType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByUserId(Long userId);
    List<Alert> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Alert> findByUserIdAndRead(Long userId, Boolean read);
    List<Alert> findByAlertType(AlertType alertType);
    List<Alert> findByTransactionId(Long transactionId);
}
