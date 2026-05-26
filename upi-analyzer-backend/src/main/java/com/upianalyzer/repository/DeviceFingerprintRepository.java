package com.upianalyzer.repository;

import com.upianalyzer.entity.DeviceFingerprint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeviceFingerprintRepository extends JpaRepository<DeviceFingerprint, Long> {
    List<DeviceFingerprint> findByUserId(Long userId);
    Optional<DeviceFingerprint> findByDeviceIdAndUserId(String deviceId, Long userId);
    Optional<DeviceFingerprint> findByDeviceId(String deviceId);
}
