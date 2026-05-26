package com.upianalyzer.repository;

import com.upianalyzer.entity.Transaction;
import com.upianalyzer.entity.TransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByUserId(Long userId);
    List<Transaction> findByUserIdOrderByTransactionDatetimeDesc(Long userId);
    List<Transaction> findByStatus(TransactionStatus status);
    List<Transaction> findByFlagged(Boolean flagged);
    List<Transaction> findByFlaggedAndUserId(Boolean flagged, Long userId);

    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId AND t.transactionDatetime BETWEEN :startDate AND :endDate")
    List<Transaction> findByUserIdAndDateRange(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.user.id = :userId AND t.status = com.upianalyzer.entity.TransactionStatus.FAILED")
    Long countFailedTransactionsByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.user.id = :userId AND t.status = com.upianalyzer.entity.TransactionStatus.DELAYED")
    Long countDelayedTransactionsByUserId(@Param("userId") Long userId);

    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.user.id = :userId AND t.status = com.upianalyzer.entity.TransactionStatus.SUCCESS")
    BigDecimal sumSuccessfulTransactionAmountByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.user.id = :userId AND t.transactionDatetime BETWEEN :startDate AND :endDate")
    Long countTransactionsByUserIdInDateRange(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
}
